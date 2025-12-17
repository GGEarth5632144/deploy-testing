import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import Loadable from "../Improviser/Loadable";
import Userlayout from "../layout/Userlayout";
import ProtectedRoute from "./ProtectedRoute";
import type { userinterface } from "../Interface/User";

// === Pages ===
const Dashboard = Loadable(lazy(() => import("../pages/dashboard")));
const Customer = Loadable(lazy(() => import("../pages/customer")));
const Report = Loadable(lazy(() => import("../pages/report")));
const Setting = Loadable(lazy(() => import("../pages/setting")));
const User = Loadable(lazy(() => import("../pages/user")));
const Profile = Loadable(lazy(() => import("../pages/profile")));
const Club = Loadable(lazy(() => import("../pages/Club/ClubPage")));
const ClubRequestForm = Loadable(lazy(() => import("../pages/Club/ClubRequestForm")));
const MyClubRequests = Loadable(lazy(() => import("../pages/Club/MyClubRequests")));
const Petition = Loadable(lazy(() => import("../pages/petition/petition")));

const ClubDetail = Loadable(lazy(() => import("../pages/ClubDetail/ClubDetail")));
const ActivityEvaluation = Loadable(lazy(() => import("../pages/evaluation")));
const ChatRoom = Loadable(lazy(() => import("../pages/chat/ChatRoom")));

const Userroute = (
  onLogout: () => void,
  user: userinterface | null
): RouteObject[] => [
      {
        path: "/",
        element: (
          <ProtectedRoute isLoggedIn={true}>
            <Userlayout onLogout={onLogout} user={user} />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Dashboard /> },
          { path: "/customer", element: <Customer /> },
          { path: "/setting", element: <Setting /> },
          { path: "/report", element: <Report /> },
          { path: "/user", element: <User /> },
          { path: "/profile", element: <Profile /> },
          { path: "/club", element: <Club /> },
          { path: "/club-request", element: <ClubRequestForm /> },
          { path: "/my-club-requests", element: <MyClubRequests /> },
          { path: "/club/:id", element: <ClubDetail /> },
          { path: "/petition", element: <Petition /> },
          { path: "/evaluation", element: <ActivityEvaluation /> },
          { path: "/chat", element: <ChatRoom /> },
      ],
      },
    ];

export default Userroute;
