import socket from "./socket";

export const STUN_SERVERS = {
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302",
    },
    {
      urls: [
        "turn:relay1.expressturn.com:3478?transport=udp",
        "turn:relay1.expressturn.com:80?transport=tcp",
      ],
      username: "efX5H4G6JZ8K3Y7L",
      credential: "efX5H4G6JZ8K3Y7L",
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

    this.localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    return this.localStream;
  }

  initPeerConnection(targetSocketId: string) {
    this.targetSocketId = targetSocketId;

    this.peerConnection = new RTCPeerConnection({
      ...STUN_SERVERS,
      iceTransportPolicy: "relay", // FORCE TURN (important)
    });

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
        this.onConnectionStateChange(
          this.peerConnection.connectionState
        );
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

    socket.emit("call-user", {
      targetSocketId,
      offer,
      callerName,
    });

    return offer;
  }

  async handleIncomingCall(from: string, offer: RTCSessionDescriptionInit) {
    const pc = this.initPeerConnection(from);

    pc.ondatachannel = (event) => {
      this.setupDataChannel(event.channel);
    };

    await pc.setRemoteDescription(new RTCSessionDescription(offer));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socket.emit("answer-call", {
      targetSocketId: from,
      answer,
      accepted: true,
    });

    return answer;
  }

  async handleCallAnswered(answer: RTCSessionDescriptionInit) {
    if (this.peerConnection) {
      await this.peerConnection.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
    }
  }

  async handleIceCandidate(candidate: RTCIceCandidateInit) {
    if (this.peerConnection && this.peerConnection.remoteDescription) {
      await this.peerConnection.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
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
