"use client";

import { useEffect, useRef, useState } from "react";

// Philippine Standard Geographic Code data, served free by psgc.gitlab.io.
const API = "https://psgc.gitlab.io/api";
// Metro Manila has no province, so it stands in as one.
const NCR = "NCR";

type Place = { code: string; name: string };

const cache = new Map<string, Promise<Place[]>>();
function load(path: string): Promise<Place[]> {
  let hit = cache.get(path);
  if (!hit) {
    hit = fetch(`${API}${path}`)
      .then((r) => {
        if (!r.ok) throw new Error(`PSGC ${r.status}`);
        return r.json() as Promise<Place[]>;
      })
      .then((list) => list.map(({ code, name }) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name)));
    hit.catch(() => cache.delete(path));
    cache.set(path, hit);
  }
  return hit;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function AddressFields({ values }: { values: Record<string, string> }) {
  const [failed, setFailed] = useState(false);
  const [provinces, setProvinces] = useState<Place[] | null>(null);
  // Each list remembers which parent it belongs to, so a stale one never shows.
  const [townList, setTownList] = useState<{ of: string; list: Place[] } | null>(null);
  const [barangayList, setBarangayList] = useState<{ of: string; list: Place[] } | null>(null);
  const [province, setProvince] = useState("");
  const [town, setTown] = useState("");
  const [barangay, setBarangay] = useState("");
  // Saved names to preselect once each list arrives (editing an application).
  const saved = useRef({ province: values.province ?? "", town: values.municipality ?? "", barangay: values.barangay ?? "" });

  useEffect(() => {
    load("/provinces/")
      .then((list) => {
        const all = [...list, { code: NCR, name: "Metro Manila (NCR)" }].sort((a, b) => a.name.localeCompare(b.name));
        setProvinces(all);
        const want = saved.current.province;
        const match = want && all.find((p) => same(p.name, want) || (p.code === NCR && /metro manila|ncr/i.test(want)));
        if (match) setProvince(match.code);
      })
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (!province) return;
    const path = province === NCR ? "/regions/130000000/cities-municipalities/" : `/provinces/${province}/cities-municipalities/`;
    let live = true;
    load(path)
      .then((list) => {
        if (!live) return;
        setTownList({ of: province, list });
        const want = saved.current.town;
        const match = want && list.find((t) => same(t.name, want) || same(t.name.replace(/^City of /i, ""), want.replace(/^City of /i, "").replace(/ City$/i, "")));
        if (match) setTown(match.code);
        saved.current.town = "";
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [province]);

  useEffect(() => {
    if (!town) return;
    let live = true;
    load(`/cities-municipalities/${town}/barangays/`)
      .then((list) => {
        if (!live) return;
        setBarangayList({ of: town, list });
        const want = saved.current.barangay;
        const match = want && list.find((b) => same(b.name, want));
        if (match) setBarangay(match.name);
        saved.current.barangay = "";
      })
      .catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [town]);

  // Without the directory (offline, API down), fall back to typing the address.
  if (failed) {
    return (
      <>
        {text("province", "Province", "Bulacan", values)}
        {text("municipality", "City / Municipality", "Malolos", values)}
        {text("barangay", "Barangay", "Pinagbakahan", values)}
      </>
    );
  }

  const towns = townList && townList.of === province ? townList.list : null;
  const barangays = barangayList && barangayList.of === town ? barangayList.list : null;
  const provinceName = provinces?.find((p) => p.code === province)?.name ?? "";
  const townName = towns?.find((t) => t.code === town)?.name ?? "";

  return (
    <>
      <label className="field">
        Province
        <select className="input" required value={province} onChange={(e) => { setProvince(e.target.value); setTown(""); setBarangay(""); }}>
          <option value="" disabled>{provinces ? "Choose a province…" : "Loading…"}</option>
          {provinces?.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
        </select>
        <input type="hidden" name="province" value={province === NCR ? "Metro Manila" : provinceName} />
      </label>
      <label className="field">
        City / Municipality
        <select className="input" required value={town} onChange={(e) => { setTown(e.target.value); setBarangay(""); }}>
          <option value="" disabled>{!province ? "Choose a province first" : towns ? "Choose a city or municipality…" : "Loading…"}</option>
          {towns?.map((t) => <option key={t.code} value={t.code}>{t.name}</option>)}
        </select>
        <input type="hidden" name="municipality" value={townName} />
      </label>
      <label className="field">
        Barangay
        <select className="input" name="barangay" required value={barangay} onChange={(e) => setBarangay(e.target.value)}>
          <option value="" disabled>{!town ? "Choose a city or municipality first" : barangays ? "Choose a barangay…" : "Loading…"}</option>
          {barangays?.map((b) => <option key={b.code} value={b.name}>{b.name}</option>)}
        </select>
      </label>
    </>
  );
}

function text(name: string, label: string, placeholder: string, values: Record<string, string>) {
  return (
    <label className="field">
      {label}
      <input className="input" name={name} placeholder={placeholder} required defaultValue={values[name] ?? ""} />
    </label>
  );
}
