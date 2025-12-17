// === src/hooks/usePageGuard.ts ===
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const usePageGuard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState<boolean>(true);

  useEffect(() => {
    // ถ้า dev mode ให้ข้าม guard (เพื่อพัฒนาได้สะดวก)
    if (import.meta.env.MODE === "development") return; //npm run dev

    // รอให้ react-router อัปเดต state ก่อน  //npm run build or preview
    const fromUI = location.state?.fromUI;

    if (!fromUI) {
      console.warn("You have no permission to access with URL", location.pathname);
      setAllowed(false); // บล็อกการแสดงผลหน้านี้ก่อน
      navigate("/", { replace: true, state: { fromUI: true } });
    } else {
      setAllowed(true); // ✅ ถ้ามาจาก UI ให้ render ได้ตามปกติ
    }
  }, [location.key]);

  return allowed;
};
