import { useRef, useState } from "react";
import { FiMapPin } from "react-icons/fi";
import { areas, districts, divisions, locationText, parseLocation } from "../locations";

function Fields({ initial, name, required }) {
  const parsed = parseLocation(initial);
  const [division, setDivision] = useState(parsed.division);
  const [district, setDistrict] = useState(parsed.district);
  const [area, setArea] = useState(parsed.area);
  const [custom, setCustom] = useState(Boolean(area && !areas(division, district).includes(area)));
  const legacy = !division && initial && area === initial;
  const select = (title, values, value, change, disabled = false) => (
    <div className="min-w-0">
      <strong className="block mb-1 text-sm">{title}</strong>
      <select className="db-control w-full" aria-label={title} value={value}
        required={required && !legacy} disabled={disabled} onChange={event => change(event.target.value)}>
        <option value="">{required ? "Select " + title.toLowerCase() : "All " + title.toLowerCase() + "s"}</option>
        {values.map(item => <option key={item}>{item}</option>)}
        {title === "Area" && <option value="custom">Other area</option>}
      </select>
    </div>
  );
  function resetArea() { setArea(""); setCustom(false); }
  return <div className="bd-location">
    {select("Division", divisions, division, next => { setDivision(next); setDistrict(""); resetArea(); })}
    {select("District", districts(division), district, next => { setDistrict(next); resetArea(); }, !division)}
    {select("Area", areas(division, district), custom ? "custom" : area, next => {
      setCustom(next === "custom"); setArea(next === "custom" ? "" : next);
    }, !district)}
    {custom && <input className="db-control w-full col-span-full" aria-label="Other area" placeholder="Neighborhood or village"
      maxLength={60} required={required} pattern=".*\\S.*" value={area} onChange={event => setArea(event.target.value)} />}
    <input type="hidden" name={name} value={locationText(division, district, area)} />
  </div>;
}

export default function LocationPicker({ initial = "", name = "location", onChange, inline = false }) {
  const dialog = useRef(null);
  const [value, setValue] = useState(initial);
  const [revision, reset] = useState(0);
  if (inline) return <Fields initial={initial} name={name} required />;
  const selected = onChange ? initial : value;
  function apply(next) {
    dialog.current.close();
    if (onChange) onChange(next);
    else setValue(next);
  }
  return <div className="min-w-0">
    <input type="hidden" name={name} value={selected} />
    <button type="button" aria-haspopup="dialog" aria-label={"Location: " + (selected || "Bangladesh")}
      className="db-control w-full flex gap-2 items-center" title={selected || "Choose location"} onClick={() => { reset(revision + 1); dialog.current.showModal(); }}>
      <FiMapPin /><span className="truncate">{selected || "Location"}</span>
    </button>
    <dialog ref={dialog} aria-label="Choose location" className="bd-dialog" onKeyDown={e => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); apply(e.currentTarget.querySelector("[type=hidden]").value); }
    }}>
      <h2 className="text-xl font-bold mb-4">Where do you need help?</h2>
      <Fields key={revision} initial={selected} />
      <div className="flex items-center gap-3 mt-5 flex-wrap">
        <button type="button" className="db-link mr-auto" onClick={() => apply("")}>Clear</button>
        <button type="button" className="db-control" onClick={() => dialog.current.close()}>Cancel</button>
        <button type="button" className="hh-primary" onClick={() => apply(dialog.current.querySelector("[type=hidden]").value)}>Apply</button>
      </div>
    </dialog>
  </div>;
}
