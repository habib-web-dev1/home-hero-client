import { createBrowserRouter } from "react-router";
import { readListing } from "../planner";
import { lazy } from "react";
import Layout from "../components/Layout";
import Home from "../pages/Home";
import PrivateRoute from "../routes/PrivateRoute";
import AdminRoute from "../routes/AdminRoute"; // Import AdminRoute
import ProviderRoute from "../routes/ProviderRoute"; // Import ProviderRoute
import ErrorPage from "../pages/ErrorPage";
import DashboardLayout from "../components/DashboardLayout";

const Providers = lazy(() => import("../pages/Providers"));
const ProviderProfile = lazy(() => import("../pages/ProviderProfile"));
const Planner = lazy(() => import("../pages/Planner"));
const AllServices = lazy(() => import("../pages/AllServices"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const ServiceDetails = lazy(() => import("../pages/ServiceDetails"));
const About = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact"));
const Blog = lazy(() => import("../pages/Blog"));
const ProviderCalendar = lazy(() => import("../pages/ProviderCalendar"));
const MyBookings = lazy(() => import("../pages/MyBookings"));
const AddService = lazy(() => import("../pages/AddService"));
const MyServices = lazy(() => import("../pages/MyServices"));
const Profile = lazy(() => import("../pages/Profile"));
const DashboardHome = lazy(() => import("../pages/DashboardHome"));
const ManageUsers = lazy(() => import("../pages/ManageUsers"));

const Inbox = lazy(() => import("../pages/Inbox"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <p role="status">Loading HomeHero…</p>,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "home",
        element: <Home />,
      },
      {
        path: "services",
        element: <AllServices />,
      },
      { path: "providers", element: <Providers /> },
      { path: "providers/:teamId", element: <ProviderProfile /> },
      { path: "planner/:tool?", element: <Planner /> },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
      {
        path: "blog/:slug?",
        element: <Blog />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "register",
        element: <Register />,
      },
      {
        path: "services/:id",
        errorElement: <ErrorPage />,
        loader: async ({ params, request }) => {
          const listing = await readListing(params.id, request.signal);
          if (!listing) throw new Response("Not found", { status: 404 });
          return listing;
        },
        element: <ServiceDetails />,
      },
    ],
  },
  {
    // ROLE-BASED DASHBOARD PARENT ROUTE
    path: "/dashboard",
    errorElement: <ErrorPage />,
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardHome />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      // Customer Routes (Accessible to all logged in users)
      {
        path: "my-bookings",
        element: <MyBookings />,
      },
      // Provider Routes (Guarded)
      {
        path: "calendar",
        element: <ProviderRoute><ProviderCalendar /></ProviderRoute>,
      },
      {
        path: "requests",
        element: <ProviderRoute><MyBookings key="provider" provider /></ProviderRoute>,
      },
      {
        path: "add-service",
        element: (
          <ProviderRoute>
            <AddService />
          </ProviderRoute>
        ),
      },
      {
        path: "my-services",
        element: (
          <ProviderRoute>
            <MyServices />
          </ProviderRoute>
        ),
      },
      { path: "inbox", element: <AdminRoute><Inbox /></AdminRoute> },
      {
        path: "manage-users",
        element: (
          <AdminRoute>
            <ManageUsers />
          </AdminRoute>
        ),
      },
    ],
  },
  {
    path: "*",
    element: <ErrorPage />,
  },
]);
export default router;
