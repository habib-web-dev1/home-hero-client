import { API_BASE_URL } from "./config/api";

export const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const startTimes = ["09:00", "11:00", "13:00", "15:00", "17:00"];
export const portraitUrl = (id, version) => id && version ?
  API_BASE_URL + "/providers/" + id + "/photo/" + version : "";
export const teamAreas = team => team.serviceAreas?.length ? team.serviceAreas :
  [...new Set(team.listings.map(item => item.serviceArea).filter(Boolean))];
export const areaSummary = areas => areas.map(area => area.split(", ").slice(0, 2).join(", ")).join(" · ");
