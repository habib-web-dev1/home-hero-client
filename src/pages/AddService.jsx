import { useNavigate } from "react-router";
import ListingForm from "../components/ListingForm";

export default function AddService() {
  const navigate = useNavigate();
  return <div className="db-stack max-w-4xl">
    <h1>Add service</h1>
    <ListingForm done={() => navigate("/dashboard/my-services")} cancel={() => navigate("/dashboard/my-services")} />
  </div>;
}
