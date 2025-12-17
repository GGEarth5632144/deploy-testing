// === Usernotloginroutes.tsx ===
import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import Loadable from "../Improviser/Loadable";
import Universallayout from "../layout/Universallayout";

const Dashboard = Loadable(lazy(() => import("../pages/dashboard")));
const Setting = Loadable(lazy(() => import("../pages/setting")));
const Report = Loadable(lazy(() => import("../pages/report")));

const ClubPage = Loadable(lazy(() => import("../pages/Club/ClubPage")));
const ClubDetail = Loadable(lazy(() => import("../pages/ClubDetail/ClubDetail")));

const Usernotloginroutes = (
  onLogin: (token: string) => void
): RouteObject[] => [
    {
      path: "/",
      element: <Universallayout onLogin={onLogin} />,
      children: [
        { index: true, element: <Dashboard /> },
        { path: "/setting", element: <Setting /> },
        { path: "/report", element: <Report /> },
        { path: "/clubs", element: <ClubPage /> },
        { path: "/club/:id", element: <ClubDetail /> },
      ],
    },
  ];

export default Usernotloginroutes;
