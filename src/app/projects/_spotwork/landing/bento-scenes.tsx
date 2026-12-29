"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import { css, cx } from "../../../../../styled-system/css";
import { DemoCursor } from "@/components/demo/demo-cursor";
import type { SceneName } from "./bento-tiles";
import { useBeats, useTween } from "./use-beats";
import { noShowRisk } from "../dashboard";
import { CUSTOMER, PEOPLE, clock, duration, type Person } from "../data";
import { Avatar, CheckInPill } from "../data-table";
import { ProgressBar } from "../data-viz";
import { BUILDING, GOODLEAF_TEMPLATES } from "../demos";
import { GeofenceMap } from "../geofence-map";
import { centroid, inside, type Geofence, type LatLng } from "../geofence";
import { COMPANY_PLACE, entranceAt } from "../geo";
import { channelsOf, rampOf, scaleOf } from "../oklch";
import type { Level } from "../risk-levels";
import { NoShowRisk } from "../risk-chart";
import { Calendar, PERIOD } from "../shift-calendar";
import type { Iso } from "../shifts";
import { Metadata, SourcePill } from "../timecard";
import { Button, Card, Checkbox, Field, Pill, SegmentedControl, Stepper, Switch, Typography } from "../ui";
import companyCcls from "../assets/company-ccls.png";
import goodLeaf from "../assets/companies/goodleaf-farms.png";
import AddIcon from "../assets/add.svg";
import ConfirmedIcon from "../assets/confirmed.svg";

// What the homepage's tiles play (bento.tsx): each the prototype's own components, given their state beat by beat.

type SceneProps = { playing: boolean; reduced: boolean };

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const RAISED = "var(--sw-overlay-shadow)";

const centredStyle = css({
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "safe center",
  justifyContent: "center",
  paddingBlockEnd: "xl",
  "@container (max-width: 330px)": { "& > *": { zoom: "0.8" } },
  "@container (min-width: 1440px)": { "& > *": { zoom: "1.15" } },
});

// A pill laid over a picture or a table: its own fill lets what is under it through.
const plateStyle = css({ borderRadius: "var(--sw-radius-full)", backgroundColor: "var(--sw-surface-default)", boxShadow: RAISED });
const fillStyle = css({ position: "absolute", inset: 0 });

/** Shown or not, rising into its place as it comes. */
const appearStyle = css({
  transition: `opacity 400ms ease, transform 600ms ${EASE}`,
  "&[data-hidden]": { opacity: 0, transform: "translateY(0.75rem)" },
});
const hidden = (yes: boolean) => ({ "data-hidden": yes ? "" : undefined });

/** Where a point of `of` stands in the scene's own box, once it's laid out. */
function useSpot(root: RefObject<HTMLElement | null>, find: (root: HTMLElement) => Element | null | undefined, key: unknown) {
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const at = root.current && find(root.current)?.getBoundingClientRect();
      const box = root.current?.getBoundingClientRect();
      if (at && box) setSpot({ x: at.left + at.width / 2 - box.left, y: at.top + at.height / 2 - box.top });
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `find` is read as `key` changes
  }, [root, key]);
  return spot;
}

// Design system: a card's parts apart, each under its name, then together in the card, and used.

const COMPONENT_BEATS = [1900, 1100, 800, 800, 1100, 700, 1500];
const kitStyle = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: "var(--sw-gap-xl)",
  width: "23rem",
  maxWidth: "calc(100% - 2rem)",
  padding: "var(--sw-padding-xl)",
  "--spread": "0.12",
  "@container (min-width: 600px)": { "--spread": "1" },
});
const kitGroundStyle = css({
  position: "absolute",
  inset: 0,
  borderRadius: "var(--sw-radius-md)",
  backgroundColor: "var(--sw-surface-default)",
  boxShadow: RAISED,
  transition: `opacity 500ms ease, transform 900ms ${EASE}`,
  "&[data-apart]": { opacity: 0, transform: "scale(0.96)" },
});
const partStyle = css({
  position: "relative",
  borderRadius: "var(--sw-radius-md)",
  transition: `transform 900ms ${EASE}`,
  "&::before": {
    content: '""',
    position: "absolute",
    inset: "calc(-1 * var(--sw-padding-md))",
    borderRadius: "var(--sw-radius-md)",
    backgroundColor: "var(--sw-surface-default)",
    boxShadow: "inset 0 0 0 1px var(--sw-border-subdued)",
    opacity: 0,
    transition: "opacity 400ms ease",
  },
  "& > *": { position: "relative" },
  "& > [data-part-name]": {
    position: "absolute",
    insetInlineStart: "calc(-1 * var(--sw-padding-md))",
    insetBlockEnd: "calc(100% + var(--sw-padding-md) + var(--sw-gap-xxs))",
    opacity: 0,
    whiteSpace: "nowrap",
    color: "var(--sw-glyph-info)",
    transition: "opacity 400ms ease",
  },
  "&[data-apart]": {
    transform: "translate(calc(var(--dx) * var(--spread)), var(--dy))",
    "&::before, & > [data-part-name]": { opacity: 1 },
  },
});
const rowStyle = css({ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--sw-gap-xl)" });

function Part({ name, apart, dx, dy, children }: { name: string; apart: boolean; dx: string; dy: string; children: ReactNode }) {
  return (
    <div className={partStyle} data-apart={apart ? "" : undefined} style={{ "--dx": dx, "--dy": dy } as CSSProperties}>
      <Typography variant="metadata" data-part-name="">
        {name}
      </Typography>
      {children}
    </div>
  );
}

function ComponentsScene(props: SceneProps) {
  const beat = useBeats(COMPONENT_BEATS, { ...props, still: 6 });
  const apart = beat === 0;
  const checkedIn = beat >= 4 ? 5 : 3;
  return (
    <div className={centredStyle}>
      <div className={kitStyle}>
        <div className={kitGroundStyle} data-apart={apart ? "" : undefined} />
        <Part name="Card.Header" apart={apart} dx="-5.5rem" dy="-3.5rem">
          <Card.Header>
            <Avatar type="company" src={companyCcls} />
            <Card.Content>
              <Typography variant="subheading">Weekdays Afternoon Shift</Typography>
              <Typography variant="body" color="subdued">{`${clock(15 * 60)}—${clock(24 * 60)}`}</Typography>
            </Card.Content>
          </Card.Header>
        </Part>
        <Part name="SegmentedControl" apart={apart} dx="6rem" dy="-2.25rem">
          <SegmentedControl value={beat >= 2 ? "week" : "day"} layout="fill" aria-label="Period">
            <SegmentedControl.Segment value="day">Day</SegmentedControl.Segment>
            <SegmentedControl.Segment value="week">Week</SegmentedControl.Segment>
          </SegmentedControl>
        </Part>
        <Part name="Stepper" apart={apart} dx="-7rem" dy="-1rem">
          <div className={rowStyle}>
            <Typography variant="bodyLarge">No. of Workers</Typography>
            <Stepper value={beat >= 3 ? 5 : 4} />
          </div>
        </Part>
        <Part name="Switch" apart={apart} dx="5rem" dy="0.25rem">
          <Field orientation="horizontal">
            <Switch checked={beat >= 3} />
            <Field.Label>Auto-send offers with SpotFill™</Field.Label>
          </Field>
        </Part>
        <Part name="ProgressBar" apart={apart} dx="-4rem" dy="1.5rem">
          <ProgressBar value={checkedIn} max={5} fill>
            <Typography variant="bodyStrong">{checkedIn}</Typography>
            <Typography variant="metadata" color="subdued">
              of 5 checked in
            </Typography>
          </ProgressBar>
        </Part>
        <Part name="Button" apart={apart} dx="6.5rem" dy="2.75rem">
          <div className={rowStyle}>
            <CheckInPill status={beat >= 4 ? "Checked In" : "Upcoming"} />
            <Button size="small" className={pressedStyle} data-pressed={beat === 5 ? "" : undefined}>
              <AddIcon aria-hidden />
              Post new shift...
            </Button>
          </div>
        </Part>
      </div>
    </div>
  );
}
const pressedStyle = css({ transition: "transform 150ms ease", "&[data-pressed]": { transform: "scale(0.94)" } });

// Check-ins: a timecard's hours adjusted, who did it recorded, then confirmed.

const TIMECARD_BEATS = [1500, 900, 1300, 2200];
const LEFT_EARLY = 23 * 60 + 12;
const timecardStyle = css({ width: "17.5rem", boxShadow: RAISED });
const pairStyle = css({
  display: "flex",
  flexDirection: "column",
  "& > :last-child": { transition: "color 300ms ease", width: "fit-content", borderRadius: "var(--sw-radius-xxs)" },
  "&[data-edited] > :last-child": { color: "var(--sw-glyph-warning)", backgroundColor: "var(--sw-surface-warning)" },
});
const swapStyle = css({ display: "grid", "& > *": { gridArea: "1 / 1", justifySelf: "start" } });

function TimecardScene(props: SceneProps) {
  const beat = useBeats(TIMECARD_BEATS, { ...props, still: 3 });
  const [end] = useTween([beat === 0 ? LEFT_EARLY : 24 * 60], 700);
  const at = Math.round(end);
  const start = 15 * 60;
  const pair = (label: string, value: string, edited = false) => (
    <div className={pairStyle} data-edited={edited ? "" : undefined}>
      <Typography variant="metadata" color="subdued">
        {label}
      </Typography>
      <Typography variant="body">{value}</Typography>
    </div>
  );
  return (
    <div className={centredStyle}>
      <Card className={timecardStyle}>
        <div className={swapStyle}>
          <span className={appearStyle} {...hidden(beat !== 0)}>
            <SourcePill source="checked" />
          </span>
          <span className={appearStyle} {...hidden(beat !== 1 && beat !== 2)}>
            <SourcePill source="adjusted" tone="warning" />
          </span>
          <span className={appearStyle} {...hidden(beat !== 3)}>
            <Pill state="success">
              <ConfirmedIcon aria-hidden />
              Confirmed
            </Pill>
          </span>
        </div>
        <div className={rowStyle}>
          {pair("Start Time", clock(start))}
          {pair("End Time", clock(at), beat === 1 || beat === 2)}
          {pair("Duration", duration(at - start))}
        </div>
        <div className={appearStyle} {...hidden(beat < 2)}>
          <Metadata>
            <Typography tag="p" variant="body">{`${clock(LEFT_EARLY)} to ${clock(24 * 60)}`}</Typography>
            <Typography tag="div" variant="metadata" color="subdued">{`Adjusted by ${CUSTOMER} • 12:03 AM`}</Typography>
          </Metadata>
        </div>
      </Card>
    </div>
  );
}

// Check-ins: one worker's no-show risk after another's.

const RISK_BEATS = [2200, 2200, 2200];
const AT_RISK: Person[] = [PEOPLE.angel, PEOPLE.sikander, PEOPLE.brittany];
// On the tile itself, which is darker than the cards the chart is drawn for.
const riskStyle = css({
  "--sw-glyph-subdued": "var(--sw-glyph-default)",
  "--sw-border-subdued": "var(--sw-border-default)",
  width: "18.75rem",
  "& [role=img]": { paddingBlock: "1.75rem 0" },
});

function RiskScene(props: SceneProps) {
  const beat = useBeats(RISK_BEATS, { ...props, still: 2 });
  const worker = AT_RISK[beat];
  const readings = noShowRisk(worker);
  const levels = useTween(
    readings.map((reading) => reading.level),
    800,
  );
  return (
    <div className={centredStyle}>
      <NoShowRisk
        className={riskStyle}
        name={worker.name}
        heading={worker.name}
        // Between two workers the levels are between steps, which only the drawing reads: the scene is hidden from the rest.
        readings={readings.map((reading, i) => ({ ...reading, level: levels[i] as Level }))}
      />
    </div>
  );
}

// Check-ins: a geofence's corners dragged out to the building's walls, which takes in a worker by its far door.

// Each corner's own outline, and the order they're dragged in.
const CORNERS = [[1, 2], [3, 4, 5], [6], [0, 7, 8]];
const GEOFENCE_BEATS = [1300, 1000, 1000, 1000, 1000, 2600];
const MIDDLE = centroid(BUILDING);
const HANDLES = [2, 3, 6, 0];
/** Where a corner stood before it was dragged: all of its points on one, half way in. */
const INNER: LatLng[] = CORNERS.map((_, i) => {
  const corner = BUILDING[HANDLES[i]];
  return { lat: MIDDLE.lat + (corner.lat - MIDDLE.lat) * 0.42, lng: MIDDLE.lng + (corner.lng - MIDDLE.lng) * 0.42 };
});
const fenceAfter = (dragged: number): Geofence =>
  BUILDING.map((point, i) => {
    const corner = CORNERS.findIndex((points) => points.includes(i));
    return corner < dragged ? point : INNER[corner];
  });
const WORKER: LatLng = {
  lat: MIDDLE.lat + (BUILDING[3].lat - MIDDLE.lat) * 0.78,
  lng: MIDDLE.lng + (BUILDING[3].lng - MIDDLE.lng) * 0.78,
};
const workerAt = () => WORKER;
// The picture covers the tile whatever its shape: it's of nowhere in particular under the fence.
const mapFillStyle = css({
  height: "100%",
  "& > [data-map][data-map]": { height: "100%", borderRadius: "0" },
  "& > [data-map] > img": { inset: "0!", width: "100%!", height: "100%!", objectFit: "cover" },
});
const statusStyle = css({ position: "absolute", insetBlockStart: "1rem", insetInlineEnd: "1rem", display: "grid", "& > *": { gridArea: "1 / 1", justifySelf: "end" } });

function GeofenceScene(props: SceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const beat = useBeats(GEOFENCE_BEATS, { ...props, still: 5 });
  const dragged = Math.min(beat, 4);
  const flat = useTween(
    fenceAfter(dragged).flatMap(({ lat, lng }) => [lat, lng]),
    850,
  );
  const fence = BUILDING.map((_, i) => ({ lat: flat[2 * i], lng: flat[2 * i + 1] }));
  const holding = beat >= 1 && beat <= 4;
  const corner = Math.min(beat, 4) - 1;
  const spot = useSpot(root, (node) => node.querySelectorAll("[data-anchor]")[HANDLES[Math.max(corner, 0)]], `${flat.join()} ${beat}`);
  const onSite = inside(fence, WORKER);
  return (
    <div ref={root} className={fillStyle}>
      <div className={mapFillStyle}>
        <GeofenceMap place={COMPANY_PLACE} value={fence} entrance={entranceAt(COMPANY_PLACE)} worker={workerAt} size="wide" />
      </div>
      <div className={statusStyle}>
        <span className={cx(plateStyle, appearStyle)} {...hidden(onSite)}>
          <CheckInPill status="Missing Check-in" />
        </span>
        <span className={cx(plateStyle, appearStyle)} {...hidden(!onSite)}>
          <CheckInPill status="Checked In" />
        </span>
      </div>
      <DemoCursor point={spot} moveMs={0} pressed={holding} taps={0} visible={holding} />
    </div>
  );
}

// Design system: one step of lightness picked out across every hue's ramp, and what it colours.

const HUES = [
  { name: "Active", hue: 263.14, tone: "info" },
  { name: "Success", hue: 147.79, tone: "success" },
  { name: "Warning", hue: 75.15, tone: "warning" },
  { name: "Alert", hue: 29.72, tone: "alert" },
];
const LIGHTNESS = scaleOf(29, 97);
const RAMPS = HUES.map(({ hue }) => rampOf(`oklch(47.89% 0.216 ${hue})`, "700", LIGHTNESS, 0.0446));
const TOKEN_ROLES = [
  { step: "50", role: "Surface" },
  { step: "300", role: "Outline" },
  { step: "700", role: "Text" },
];
const TOKEN_BEATS = [1500, 1500, 2600];
const tokensStyle = css({ display: "flex", flexDirection: "column", gap: "var(--sw-gap-xl)", width: "17.5rem" });
const rampsStyle = css({ display: "grid", gridTemplateColumns: "repeat(11, minmax(0, 1fr))", gap: "2px" });
const swatchStyle = css({
  height: "1.5rem",
  borderRadius: "var(--sw-radius-xxs)",
  transition: `transform 600ms ${EASE}, opacity 400ms ease`,
  opacity: 0.45,
  "&[data-picked]": { opacity: 1, transform: "scale(1.3, 1.12)" },
});
const samplesStyle = css({ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "var(--sw-gap-xs)" });
const sampleStyle = css({
  display: "flex",
  justifyContent: "center",
  paddingBlock: "var(--sw-padding-xs)",
  borderRadius: "var(--sw-radius-full)",
  color: "var(--sw-glyph-disabled)",
  boxShadow: "inset 0 0 0 1px transparent",
  transition: "background-color 400ms ease, box-shadow 400ms ease, color 400ms ease",
  "& > *": { color: "inherit" },
});

function TokensScene(props: SceneProps) {
  const beat = useBeats(TOKEN_BEATS, { ...props, still: 2 });
  const { step, role } = TOKEN_ROLES[beat];
  const colour = (ramp: number, name: string) => RAMPS[ramp].find(([each]) => each === name)![1];
  return (
    <div className={centredStyle}>
      <div className={tokensStyle}>
        <div className={rampsStyle}>
          {RAMPS.flatMap((ramp, i) =>
            ramp.map(([each, color]) => (
              <span key={`${i} ${each}`} className={swatchStyle} data-picked={each === step ? "" : undefined} style={{ backgroundColor: color }} />
            )),
          )}
        </div>
        <div className={rowStyle}>
          <Typography variant="body">{`${role} ${step}`}</Typography>
          <Typography variant="body" color="subdued">{`Lightness ${channelsOf(colour(0, step))[0]}%`}</Typography>
        </div>
        <div className={samplesStyle}>
          {HUES.map(({ name }, i) => (
            <span
              key={name}
              className={sampleStyle}
              style={{
                backgroundColor: colour(i, "50"),
                boxShadow: beat >= 1 ? `inset 0 0 0 1px ${colour(i, "300")}` : undefined,
                color: beat >= 2 ? colour(i, "700") : undefined,
              }}
            >
              <Typography variant="metadata">{name}</Typography>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Activation: a company's templates ticked and its pool filled, before it has signed up.

const ONBOARDING_BEATS = [1300, 500, 500, 900, 1000, 2400];
const POOL = [PEOPLE.angel, PEOPLE.rayna, PEOPLE.disha, PEOPLE.maria, PEOPLE.sikander, PEOPLE.aspen];
const companyStyle = css({ width: "17.5rem", boxShadow: RAISED });
// The upload's mark is half its width, so the picture is let past its box.
const logoStyle = css({
  flexShrink: 0,
  width: "3rem",
  height: "3rem",
  overflow: "hidden",
  borderRadius: "var(--sw-radius-xs)",
  boxShadow: "inset 0 0 0 1px var(--sw-border-subdued)",
  "& > img": { width: "100%", height: "100%", transform: "scale(1.6)" },
});
const checksStyle = css({ display: "flex", flexDirection: "column", gap: "var(--sw-gap-md)" });
const poolStyle = css({
  display: "flex",
  "& > *": { transition: `opacity 300ms ease, transform 500ms ${EASE}`, marginInlineEnd: "-0.375rem" },
  "& > [data-hidden]": { opacity: 0, transform: "scale(0.5)" },
  "& [data-avatar]": { borderRadius: "var(--sw-radius-full)", boxShadow: "0 0 0 2px var(--sw-surface-default)" },
});

function OnboardingScene(props: SceneProps) {
  const beat = useBeats(ONBOARDING_BEATS, { ...props, still: 5 });
  return (
    <div className={centredStyle}>
      <Card className={companyStyle}>
        <Card.Header>
          <span className={logoStyle}>
            <Image src={goodLeaf} alt="" width={48} height={48} />
          </span>
          <Card.Content>
            <Typography variant="subheading">GoodLeaf Farms</Typography>
            <Typography variant="metadata" color="subdued">
              {beat >= 5 ? "Ready to book" : "Not signed up yet"}
            </Typography>
          </Card.Content>
        </Card.Header>
        <div className={checksStyle}>
          {GOODLEAF_TEMPLATES.map((title, i) => (
            <Field key={title} orientation="horizontal">
              <Checkbox size="small" checked={beat > i} />
              <Field.Label>{title}</Field.Label>
            </Field>
          ))}
        </div>
        <div className={poolStyle}>
          {POOL.map((worker, i) => (
            <span key={worker.id} {...hidden(beat < 4)} style={{ transitionDelay: beat < 4 ? "0ms" : `${i * 70}ms` }}>
              <Avatar size="inline" src={worker.face} />
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}

// Activation: a posted schedule, dragged on into the next two weeks.

const SCHEDULE_BEATS = [1300, 500, 350, 350, 350, 350, 600, 700, 2400];
const day = (n: number): Iso => `2026-09-${String(n).padStart(2, "0")}` as Iso;
const POSTED = [7, 8, 9, 10, 11].map(day);
// What the drag, from the 14th, covers by each beat.
const DRAGGED: number[][] = [
  [],
  [14],
  [14, 15],
  [14, 15, 16],
  [14, 15, 16, 17],
  [14, 15, 16, 17, 18],
  [14, 15, 16, 17, 18, 21, 22, 23, 24, 25],
];
const monthsStyle = css({
  display: "flex",
  width: "fit-content",
  borderRadius: "var(--sw-radius-md)",
  backgroundColor: "var(--sw-surface-default)",
  boxShadow: RAISED,
  "& > *": { padding: "var(--sw-padding-xl)" },
  "& button": { transition: "background-color 200ms ease, color 200ms ease" },
});
const scheduleStyle = css({ position: "absolute", inset: 0, paddingInlineStart: "xl", paddingBlockStart: "xs" });
const marqueeStyle = css({
  position: "absolute",
  backgroundColor: "color-mix(in oklch, var(--sw-border-target) 12%, transparent)",
  boxShadow: "inset 0 0 0 1px var(--sw-border-target)",
  transition: "width 350ms linear, height 350ms linear, opacity 200ms ease",
});
const roomyStyle = css({ display: "none", "@container (min-width: 600px)": { display: "inline" } });
const addedStyle = css({
  position: "absolute",
  insetBlockEnd: "1.25rem",
  insetInlineEnd: "1.25rem",
});

function ScheduleScene(props: SceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const beat = useBeats(SCHEDULE_BEATS, { ...props, still: 8 });
  const picked = DRAGGED[Math.min(beat, 6)];
  const cell = (n: number) => (node: HTMLElement) => node.querySelector(`[data-date="${day(n)}"]`);
  const from = useSpot(root, cell(14), beat);
  const to = useSpot(root, cell(picked.at(-1) ?? 14), beat);
  const dragging = beat >= 1 && beat <= 6;
  return (
    <div ref={root} className={scheduleStyle}>
      <div className={monthsStyle}>
        {["2026-09-01", "2026-10-01", "2026-11-01"].map((month) => (
          <div key={month}>
            <Calendar
              fixed
              month={month as Iso}
              today={day(4)}
              base={POSTED}
              picked={[...POSTED, ...picked.map(day)]}
              onPick={() => {}}
            >
              {PERIOD}
            </Calendar>
          </div>
        ))}
      </div>
      {from && to && (
        <div
          className={marqueeStyle}
          style={{
            left: from.x - 18,
            top: from.y - 18,
            width: Math.max(to.x - from.x, 0) + 22,
            height: Math.max(to.y - from.y, 0) + 22,
            opacity: dragging && beat > 1 ? 1 : 0,
          }}
        />
      )}
      <span className={cx(addedStyle, plateStyle, appearStyle)} {...hidden(beat < 7)}>
        <Pill state="success">
          <ConfirmedIcon aria-hidden />
          10 dates added<span className={roomyStyle}>, offered to booked workers first</span>
        </Pill>
      </span>
      <DemoCursor point={to} moveMs={beat === 1 ? 0 : 350} pressed={dragging && beat > 1} taps={0} visible={dragging} />
    </div>
  );
}

export const SCENES: Record<SceneName, (props: SceneProps) => ReactNode> = {
  components: ComponentsScene,
  timecard: TimecardScene,
  risk: RiskScene,
  geofence: GeofenceScene,
  tokens: TokensScene,
  onboarding: OnboardingScene,
  schedule: ScheduleScene,
};
