import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import Loadable from "../Improviser/Loadable";
import Stafflayout from "../layout/Stafflayout";
import ProtectedRoute from "./ProtectedRoute";
import type { userinterface } from "../Interface/User";

// === Pages ===
const Dashboard = Loadable(lazy(() => import("../pages/dashboard")));
const Customer = Loadable(lazy(() => import("../pages/customer")));
const Report = Loadable(lazy(() => import("../pages/report")));
const Setting = Loadable(lazy(() => import("../pages/setting")));
const Staff = Loadable(lazy(() => import("../pages/staff")));
const Profile = Loadable(lazy(() => import("../pages/profile")));
const Club = Loadable(lazy(() => import("../pages/Club/ClubPage")));
const ClubManagement = Loadable(lazy(() => import("../pages/Staff/ClubManagement/ClubManagement")));
const MyClubRequests = Loadable(lazy(() => import("../pages/Club/MyClubRequests"))); // Added missing route
const ClubDetail = Loadable(lazy(() => import("../pages/ClubDetail/ClubDetail")));
const PetitionFullAccess = Loadable(lazy(() => import("../pages/petition/petitionfullaccess")));
const ActivityEvaluation = Loadable(lazy(() => import("../pages/evaluation")));
const BudgetManagement = Loadable(lazy(() => import("../pages/budget-management/BudgetManagement")));

const Staffroute = (onLogout: () => void, user: userinterface | null): RouteObject[] => [
  {
    path: "/",
    element: (
      <ProtectedRoute isLoggedIn={true}>
        <Stafflayout onLogout={onLogout} user={user} />

      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "/customer", element: <Customer /> },
      { path: "/setting", element: <Setting /> },
      { path: "/report", element: <Report /> },
      { path: "/staff", element: <Staff /> },
      { path: "/profile", element: <Profile /> },
      { path: "/club", element: <Club /> },
      { path: "/club-management", element: <ClubManagement /> },
      { path: "/my-club-requests", element: <MyClubRequests /> }, // Added missing route
      { path: "/club/:id", element: <ClubDetail /> },
      { path: "/petitionfullaccess", element: <PetitionFullAccess /> },
      { path: "/evaluation", element: <ActivityEvaluation /> },
      { path: "/budgetmanagement", element: <BudgetManagement /> },
    ],
  },
];

export default Staffroute;
