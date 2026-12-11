"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Compass, Sun, Moon, Sunset, X } from "lucide-react";

const BuildingScene = dynamic(() => import("@/components/Scenes").then((module) => module.BuildingScene), { ssr: false });
const RoomScene = dynamic(() => import("@/components/Scenes").then((module) => module.RoomScene), { ssr: false });

type Phase = "building" | "floor" | "apartment" | "tour";
type LightMode = "day" | "dusk" | "night";
type Apartment = { id: string; type: string; area: string; beds: number; baths: number; balconies: number; available: boolean };

const apartments: Apartment[] = [
  { id: "01", type: "Three bed · corner", area: "1,482", beds: 3, baths: 2, balconies: 2, available: true },
  { id: "02", type: "Two bed · garden", area: "1,106", beds: 2, baths: 2, balconies: 1, available: false },
  { id: "03", type: "Three bed · corner", area: "1,358", beds: 3, baths: 2, balconies: 1, available: true },
];

function ViewingDialog({ onClose }: { onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const response = await fetch(`${base}/api/viewings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("We couldn't send your request just now. Please try again.");
      setSubmitted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to send your request.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="viewing-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="icon-button dialog-close" aria-label="Close booking form" onClick={onClose}><X size={18} /></button>
        {submitted ? (
          <div className="success-state"><span className="success-mark"><Check size={20} /></span><p className="eyebrow">Thank you</p><h2 id="dialog-title">We'll be in touch.</h2><p>Your viewing request has been sent to our residences team.</p><button className="button button-dark" onClick={onClose}>Return to Solenne</button></div>
        ) : (
          <>
            <p className="eyebrow">A personal introduction</p><h2 id="dialog-title">Book a private viewing</h2><p className="dialog-intro">Leave us a few details and a Solenne advisor will be in touch.</p>
            <form className="viewing-form" onSubmit={submit}>
              <label>Full name<input name="name" autoComplete="name" required maxLength={100} placeholder="Your name" /></label>
              <div className="form-two"><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label><label>Phone<input name="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="+1 604 555 0142" /></label></div>
              <label>Preferred date<input name="preferredDate" type="date" min={new Date().toISOString().slice(0, 10)} required /></label>
              <label>Anything you'd like us to know?<textarea name="message" rows={3} maxLength={1500} placeholder="A home in mind, a question, or a time that suits you" /></label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-dark form-submit" type="submit" disabled={sending}>{sending ? "Sending request…" : "Request a viewing"}<ArrowRight size={16} /></button>
              <p className="privacy-note">Your details are only used to respond to this enquiry.</p>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

function FloorPlan({ apartment }: { apartment: Apartment }) {
  return (
    <div className="plan-wrap">
      <div className="plan-drawing" aria-label="Illustrated apartment floor plan">
        <div className="plan-room plan-living"><span>Living & dining</span><small>7.2 × 5.4 m</small></div>
        <div className="plan-room plan-kitchen"><span>Kitchen</span><small>3.1 × 2.8 m</small></div>
        <div className="plan-room plan-primary"><span>Primary suite</span><small>4.1 × 3.8 m</small></div>
        <div className="plan-room plan-ensuite"><span>Ensuite</span></div>
        <div className="plan-room plan-bedroom"><span>Bedroom 02</span><small>3.4 × 3.2 m</small></div>
        <div className="plan-room plan-bedroom-two"><span>Bedroom 03</span><small>3.3 × 3.1 m</small></div>
        <div className="plan-room plan-bath"><span>Bathroom</span></div>
        <div className="plan-room plan-hall"><span>Entry</span></div>
        <div className="plan-balcony"><span>Terrace</span></div>
        <div className="plan-compass"><Compass size={18} /><span>N</span></div>
        <div className="plan-scale">NTS · Illustrative plan</div>
      </div>
      <aside className="plan-specs">
        <p className="eyebrow">Residence {apartment.id} · Level 10</p><h2>{apartment.type.split(" · ")[0]}<br />corner residence</h2>
        <p className="plan-description">Thoughtfully proportioned rooms open onto a private terrace, with considered details at every turn.</p>
        <div className="spec-row"><span>Interior</span><strong>{apartment.area} sq ft</strong></div>
        <div className="spec-row"><span>Bedrooms</span><strong>{apartment.beds}</strong></div>
        <div className="spec-row"><span>Bathrooms</span><strong>{apartment.baths}</strong></div>
        <div className="spec-row"><span>Terraces</span><strong>{apartment.balconies}</strong></div>
        <div className="spec-row"><span>Availability</span><strong className={apartment.available ? "available" : "unavailable"}>{apartment.available ? "Available" : "Reserved"}</strong></div>
      </aside>
    </div>
  );
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("building");
  const [floor, setFloor] = useState(10);
  const [apartment, setApartment] = useState(apartments[0]);
  const [room, setRoom] = useState<"living" | "bedroom">("living");
  const [light, setLight] = useState<LightMode>("day");
  const [showBooking, setShowBooking] = useState(false);
  const [selectedApartment, setSelectedApartment] = useState("01");

  const nextPhase = () => setPhase(phase === "building" ? "floor" : phase === "floor" ? "apartment" : phase === "apartment" ? "tour" : "building");
  const previousPhase = () => setPhase(phase === "tour" ? "apartment" : phase === "apartment" ? "floor" : "building");

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="wordmark" href="#home" onClick={() => setPhase("building")} aria-label="Solenne home">SOLENNE<span>WATERFRONT RESIDENCES</span></a>
        <nav className="top-nav"><a href="#about">About</a><button onClick={() => setShowBooking(true)}>Contact</button></nav>
        <button className="button button-book" onClick={() => setShowBooking(true)}>Book a viewing <ArrowUpRight size={15} /></button>
      </header>

      <section className={`experience experience-${phase}`} id="home">
        {phase === "building" && <>
          <div className="scene-canvas"><BuildingScene selectedFloor={floor} mode={light} /></div>
          <div className="hero-copy"><p className="eyebrow">Vancouver · Coal Harbour</p><h1>A quieter kind<br />of extraordinary.</h1><p className="hero-lede">A limited collection of waterfront homes, made for a life well considered.</p><button className="text-link" onClick={() => setPhase("floor")}>Discover the residences <ArrowRight size={16} /></button></div>
          <div className="building-caption"><span>01 / 16</span><i /><span>THE SOLENNE RESIDENCES</span></div>
          <div className="floor-picker"><div className="picker-heading"><span>EXPLORE BY LEVEL</span><span>{String(floor).padStart(2, "0")} / 16</span></div><div className="floor-options">{[16, 15, 14, 13, 12, 11, 10, 9, 8].map((item) => <button key={item} className={floor === item ? "floor-option active" : "floor-option"} onClick={() => setFloor(item)} aria-label={`Select level ${item}`}><span>{item === 16 ? "Penthouse" : `Level ${item}`}</span><b>{String(item).padStart(2, "0")}</b></button>)}</div><button className="picker-cta" onClick={() => setPhase("floor")}>View level {floor} floor plan <ArrowRight size={15} /></button></div>
          <div className="lighting-control" aria-label="Scene lighting"><button className={light === "day" ? "selected" : ""} onClick={() => setLight("day")} aria-label="Day lighting"><Sun size={15} /></button><button className={light === "dusk" ? "selected" : ""} onClick={() => setLight("dusk")} aria-label="Dusk lighting"><Sunset size={15} /></button><button className={light === "night" ? "selected" : ""} onClick={() => setLight("night")} aria-label="Night lighting"><Moon size={15} /></button></div>
          <div className="orbit-hint"><Compass size={14} /> Drag to explore</div>
        </>}

        {phase === "floor" && <>
          <div className="floor-view-head"><button className="back-link" onClick={previousPhase}><ArrowLeft size={16} /> Building</button><p className="eyebrow">The Solenne · {floor === 16 ? "Penthouse" : `Level ${floor}`}</p><h1>Room to see things<br />differently.</h1><p>Three considered homes. One exceptional outlook.</p></div>
          <div className="floor-visual"><div className="plan-topdown"><div className="topdown-unit topdown-a" onMouseEnter={() => setSelectedApartment("01")} onClick={() => { setSelectedApartment("01"); setApartment(apartments[0]); }}><span>01</span><b>3 BED</b></div><div className="topdown-unit topdown-b" onMouseEnter={() => setSelectedApartment("02")} onClick={() => { setSelectedApartment("02"); setApartment(apartments[1]); }}><span>02</span><b>2 BED</b></div><div className="topdown-unit topdown-c" onMouseEnter={() => setSelectedApartment("03")} onClick={() => { setSelectedApartment("03"); setApartment(apartments[2]); }}><span>03</span><b>3 BED</b></div><div className="topdown-core">LIFT<br />LOBBY</div><div className="north-indicator">N <ArrowUpRight size={16} /></div></div></div>
          <div className="apartment-list"><div className="apartment-list-head"><span>RESIDENCE</span><span>INTERIOR</span><span>STATUS</span></div>{apartments.map((item) => <button key={item.id} className={`apartment-row ${selectedApartment === item.id ? "active" : ""}`} onMouseEnter={() => setSelectedApartment(item.id)} onClick={() => { setSelectedApartment(item.id); setApartment(item); }}><span><b>{item.id}</b><span>{item.type}</span></span><span>{item.area} sq ft</span><span className={item.available ? "available" : "unavailable"}>{item.available ? "Available" : "Reserved"}</span><ArrowRight size={15} /></button>)}<button className="button button-dark floor-continue" onClick={() => { const selected = apartments.find((item) => item.id === selectedApartment) || apartments[0]; setApartment(selected); setPhase("apartment"); }}>Explore residence {selectedApartment} <ArrowRight size={16} /></button></div>
          <div className="floor-bottom"><span>03 RESIDENCES ON THIS LEVEL</span><div className="floor-stepper"><button aria-label="Previous level" onClick={() => setFloor(Math.max(1, floor - 1))}><ArrowDown size={14} /></button><span>LEVEL {floor}</span><button aria-label="Next level" onClick={() => setFloor(Math.min(16, floor + 1))}><ChevronDown size={14} /></button></div></div>
        </>}

        {phase === "apartment" && <>
          <div className="detail-top"><button className="back-link" onClick={previousPhase}><ArrowLeft size={16} /> Level {floor}</button><span className="eyebrow">RESIDENCE {apartment.id} · FLOOR PLAN</span><button className="text-link" onClick={() => setPhase("tour")}>Take the 360° tour <ArrowRight size={16} /></button></div>
          <FloorPlan apartment={apartment} />
          <div className="plan-actions"><span>Level {floor} · North-west corner</span><button className="button button-dark" onClick={() => setShowBooking(true)}>Book a viewing <ArrowUpRight size={15} /></button></div>
        </>}

        {phase === "tour" && <>
          <div className="tour-top"><button className="back-link" onClick={previousPhase}><ArrowLeft size={16} /> Residence {apartment.id}</button><div><p className="eyebrow">A sense of place</p><h1>Step inside.</h1></div><span className="tour-drag"><Compass size={15} /> Drag to look around</span></div>
          <div className="room-scene"><RoomScene room={room} /><div className="room-label"><span>RESIDENCE {apartment.id}</span><b>{room === "living" ? "Living & kitchen" : "Primary bedroom"}</b><span>360° IMMERSIVE VIEW</span></div></div>
          <div className="tour-bottom"><div className="room-tabs"><button className={room === "living" ? "active" : ""} onClick={() => setRoom("living")}><span>01</span> Living & kitchen</button><button className={room === "bedroom" ? "active" : ""} onClick={() => setRoom("bedroom")}><span>02</span> Primary bedroom</button></div><button className="button button-dark" onClick={() => setShowBooking(true)}>Book a private viewing <ArrowUpRight size={15} /></button></div>
        </>}
      </section>

      <footer className="site-footer" id="about"><span>© 2026 SOLENNE RESIDENCES</span><span>VANCOUVER, BRITISH COLUMBIA</span><span>AN EXPRESSION OF <b>PLACE.</b></span><button onClick={nextPhase}>{phase === "tour" ? "Return to building" : "Continue exploring"} <ArrowRight size={14} /></button></footer>
      {showBooking && <ViewingDialog onClose={() => setShowBooking(false)} />}
    </main>
  );
}