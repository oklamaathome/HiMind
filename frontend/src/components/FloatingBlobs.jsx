import React from "react";

const FloatingBlobs = () => {
  return (
    <>
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>
      <div style={styles.blob3}></div>
    </>
  );
};

export default FloatingBlobs;

const blob = {
  position: "fixed",
  borderRadius: "50%",
  filter: "blur(70px)",
  opacity: 0.4,
  zIndex: -1,
  animation: "float 12s infinite ease-in-out",
};

const styles = {

  blob1: {
    ...blob,
    width: "300px",
    height: "300px",
    background: "#dff7ee",
    top: "-50px",
    left: "-50px",
  },

  blob2: {
    ...blob,
    width: "250px",
    height: "250px",
    background: "#fff2cc",
    top: "300px",
    right: "-70px",
  },

  blob3: {
    ...blob,
    width: "280px",
    height: "280px",
    background: "#dbeafe",
    bottom: "-80px",
    left: "35%",
  },
};