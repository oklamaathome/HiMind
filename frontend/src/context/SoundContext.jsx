import React, {
  createContext,
  useRef,
  useState,
  useEffect,
  useContext,
} from "react";
import { AuthContext } from "./AuthContext"; // Ensure this path matches your file structure

export const SoundContext = createContext();

export const globalSounds = [
  {
    title: "Rain Ambience",
    emoji: "🌧️",
    color: "#8ec5ff",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200",
    audio: "/sounds/rain.mp3",
  },
  {
    title: "Forest Calm",
    emoji: "🌲",
    color: "#8fe3b0",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1200",
    audio: "/sounds/lullaby.mp3",
  },
  {
    title: "Ocean Waves",
    emoji: "🌊",
    color: "#9ad7ff",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200",
    audio: "/sounds/ambiant.mp3",
  },
  {
    title: "Night Meditation",
    emoji: "🌙",
    color: "#c8b6ff",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200",
    audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  },
];

const SoundProvider = ({ children }) => {
  const { user } = useContext(AuthContext); // Listen to global user state
  const audioRef = useRef(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  // Initialize audio instance safely
  useEffect(() => {
    audioRef.current = new Audio(globalSounds[active].audio);
    audioRef.current.loop = true;

    const updateProgress = () => {
      if (audioRef.current) {
        const percent = (audioRef.current.currentTime / audioRef.current.duration) * 100;
        setProgress(percent || 0);
      }
    };

    audioRef.current.addEventListener("timeupdate", updateProgress);

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener("timeupdate", updateProgress);
        audioRef.current.pause();
      }
    };
  }, []);

  // AUTOMATIC STOP ON LOGOUT
  useEffect(() => {
    if (!user) {
      stopSound();
    }
  }, [user]); // Fires every time the user state updates

  // Sync audio source when track changes
  useEffect(() => {
    if (!audioRef.current) return;

    const wasPlaying = playing;
    audioRef.current.src = globalSounds[active].audio;
    
    if (wasPlaying) {
      audioRef.current.play().catch((err) => console.log("Audio interrupted:", err));
    } else {
      setProgress(0);
    }
  }, [active]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().catch((err) => console.log("Audio failed:", err));
      setPlaying(true);
    }
  };

  const changeTrack = (index) => {
    setActive(index);
    setPlaying(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().catch((err) => console.log("Track swap failed:", err));
      }
    }, 50);
  };

  const stopSound = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlaying(false);
    setProgress(0);
  };

  return (
    <SoundContext.Provider
      value={{
        active,
        playing,
        progress,
        currentTrack: globalSounds[active],
        togglePlay,
        changeTrack,
        stopSound,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
};

export default SoundProvider;