import socket from "./socket";

export const STUN_SERVERS = {
  iceServers: [
    {
      urls: [
        "stun:stun.l.google.com:19302",
        "stun:stun1.l.google.com:19302",
      ],
    },
    {
      urls: [
        "turn:openrelay.metered.ca:80?transport=udp",
        "turn:openrelay.metered.ca:80?transport=tcp",
        "turn:openrelay.metered.ca:443?transport=tcp",
      ],
      username: "openrelayproject",
      credential: "openrelayproject",
    },
  ],
};

export class WebRTCManager {
  peerConnection: RTCPeerConnection | null = null;
  dataChannel: RTCDataChannel | null = null;
  localStream: MediaStream | null = null;
  targetSocketId: string | null = null;
  onRemoteStream: (stream: MediaStream | null) => void;
  onDataChannelMessage: (message: string) => void;
  onConnectionStateChange: (state: RTCPeerConnectionState) => void;

  constructor(
    onRemoteStream: (stream: MediaStream | null) => void,
    onDataChannelMessage: (message: string) => void,
    onConnectionStateChange: (state: RTCPeerConnectionState) => void
  ) {
    this.onRemoteStream = onRemoteStream;
    this.onDataChannelMessage = onDataChannelMessage;
    this.onConnectionStateChange = onConnectionStateChange;
  }

  async startLocalStream() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("API_NOT_SUPPORTED");
    }
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      return this.localStream;
    } catch (error: any) {
      console.error("Media capture failed:", error);
      throw error;
    }
  }

  initPeerConnection(targetSocketId: string) {
    this.targetSocketId = targetSocketId;
    this.peerConnection = new RTCPeerConnection(STUN_SERVERS);

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          candidate: event.candidate,
          targetSocketId: this.targetSocketId,
        });
      }
    };

    this.peerConnection.ontrack = (event) => {
      this.onRemoteStream(event.streams[0]);
    };

    this.peerConnection.onconnectionstatechange = () => {
      if (this.peerConnection) {
        this.onConnectionStateChange(this.peerConnection.connectionState);
      }
    };

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });
    }

    return this.peerConnection;
  }

  setupDataChannel(channel: RTCDataChannel) {
    this.dataChannel = channel;
    this.dataChannel.onmessage = (event) => {
      this.onDataChannelMessage(event.data);
    };
  }

  async createOffer(targetSocketId: string, callerName: string) {
    const pc = this.initPeerConnection(targetSocketId);
    const dc = pc.createDataChannel("chat");
    this.setupDataChannel(dc);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit("call-user", { targetSocketId, offer, callerName });
    return offer;
  }

  async handleIncomingCall(from: string, offer: RTCSessionDescriptionInit) {
    console.log(`[WebRTC] Handling incoming call from ${from}`);
    const pc = this.initPeerConnection(from);
    pc.ondatachannel = (event) => {
      console.log("[WebRTC] Remote data channel received");
      this.setupDataChannel(event.channel);
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("answer-call", { targetSocketId: from, answer, accepted: true });
      return answer;
    } catch (error) {
      console.error("[WebRTC] Failed to handle incoming call:", error);
      throw error;
    }
  }

  async handleCallAnswered(answer: RTCSessionDescriptionInit) {
    if (this.peerConnection) {
      console.log("[WebRTC] Call answered, setting remote description");
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  async handleIceCandidate(candidate: RTCIceCandidateInit) {
    if (this.peerConnection && this.peerConnection.remoteDescription) {
      try {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.error("[WebRTC] Error adding ice candidate", e);
      }
    } else if (this.peerConnection) {
      // Queue candidate if remote description not yet set
      console.log("[WebRTC] Queuing ICE candidate (remote description not set)");
      const checkInterval = setInterval(async () => {
        if (this.peerConnection?.remoteDescription) {
          clearInterval(checkInterval);
          try {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          } catch (e) {
            console.error("[WebRTC] Error adding queued ice candidate", e);
          }
        }
      }, 100);
      // Timeout after 10s
      setTimeout(() => clearInterval(checkInterval), 10000);
    }
  }

  sendMessage(message: string) {
    if (this.dataChannel && this.dataChannel.readyState === "open") {
      this.dataChannel.send(message);
      return true;
    }
    return false;
  }

  cleanup() {
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }
  }
}
