import Lottie from "lottie-react";
import successAnim from "../assets/success.json";

const SuccessAnimation = ({ onComplete }: { onComplete?: () => void }) => {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(255, 255, 255, 0.55)",
        backdropFilter: "blur(2px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
      }}
    >
      <Lottie
        animationData={successAnim}
        loop={false}
        autoplay={true}
        style={{ width: 200, height: 200 }}
        onComplete={() => {
          setTimeout(() => {
            onComplete?.();
          }, 1500); // ให้ค้าง overlay ไว้นานขึ้น
        }}
      />
    </div>
  );
};

export default SuccessAnimation;
