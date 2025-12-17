import React from "react";
import { Skeleton } from "antd";

const Loader: React.FC = () => (
  <div
    className="white-skeleton"
    style={{
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: 2000,
      width: "80%",
      maxWidth: 600,
    }}
  >
    <Skeleton active paragraph={{ rows: 4 }} title={{ width: "60%" }} />
  </div>
);

export default Loader;
