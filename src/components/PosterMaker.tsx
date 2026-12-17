"use client";

import { useEffect, useRef, useState } from "react";
import { NameLine } from "@/components/nominate/NameLine";
import { nominateHref } from "@/lib/awardsContent";
import { BASE_PATH, withBasePath } from "@/lib/basePath";
import { campaignLines, campaignMessage, whatsAppLink, type CommunityAward } from "@/lib/campaign";
import type { Person } from "@/lib/people";
import { makePoster, POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/poster";
import { requestJson } from "@/lib/requestJson";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";
import { useStages } from "@/lib/useStages";

const LONGEST_NAME = 40;
const TYPING_PAUSE_MS = 250;
// Enough for the poster, and a small part of what a phone's camera makes.
const PHOTO_WIDTH = 1600;

export function PosterMaker({ firstAward }: { firstAward: CommunityAward }) {
  const isVoting = useStages()?.isLive === true;
  const [award, setAward] = useState(firstAward);
  const [name, setName] = useState("");
  const [turn, setTurn] = useState(0);
  const [photo, setPhoto] = useState<ImageBitmap | null>(null);
  const [poster, setPoster] = useState<{ file: File; src: string; shows: string; photo: ImageBitmap | null } | null>(null);
  const [error, setError] = useState("");
  const picture = useRef<HTMLImageElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  const lines = campaignLines(award);
  const line = lines[turn % lines.length];
  const signature = name.trim().replace(/\s+/g, " ");
  const isClique = award === "Best Friendship Clique";
  const ask = isVoting ? "Vote for" : "Nominate";
  const shows = `“${line}” ${ask} ${signature || "your name"} for ${award}.`;
  const isCurrent = poster?.shows === shows && poster.photo === photo;

  // Someone signed in on this device finds their name there already. It is theirs to change.
  useEffect(() => {
    requestJson("/api/staff")
      .then(({ me }) => setName((typed) => typed || ((me as Person | null)?.name ?? "").slice(0, LONGEST_NAME)))
      .catch(() => undefined); // Signed out, so they write it themselves.
  }, []);

  useEffect(() => {
    let isOld = false;
    const pause = window.setTimeout(() => {
      makePoster({ line, ask, name: signature || "your name here", award, address: `${window.location.host}${BASE_PATH}` }, photo)
        .then((made) => {
          if (isOld) return;
          setPoster({ ...made, shows, photo });
          setError("");
        })
        .catch((drawError: unknown) => {
          console.error("Drawing the poster failed:", drawError);
          if (!isOld) setError("This browser can't draw the poster. Try another one, such as Chrome.");
        });
    }, TYPING_PAUSE_MS);
    return () => {
      isOld = true;
      window.clearTimeout(pause);
    };
  }, [ask, award, line, photo, shows, signature]);

  const choosePhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? [];
    event.target.value = "";
    if (!file) return;
    setError("");
    try {
      setPhoto(await createImageBitmap(file, { resizeWidth: PHOTO_WIDTH, resizeQuality: "high" }));
    } catch {
      setError("That picture can't be opened. Try another one.");
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    photoInput.current?.focus();
  };

  const changeLine = () => {
    setTurn(turn + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    picture.current?.animate([{ transform: "none" }, { transform: "rotate(-2.5deg) scale(0.97)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  };

  const link = () => `${window.location.origin}${withBasePath(isVoting ? "/finalists" : nominateHref(award))}`;

  const share = async (file: File) => {
    setError("");
    try {
      await navigator.share({ files: [file], text: campaignMessage(award, isVoting, link()) });
    } catch (shareError) {
      // Closing the phone's share menu is not a problem to report.
      if (shareError instanceof DOMException && shareError.name === "AbortError") return;
      setError("Your phone didn't open its share menu. Save the picture, then send it on WhatsApp yourself.");
    }
  };

  // Computers have a share menu too, but WhatsApp is seldom in it, so only touch screens get this button.
  const canShare = poster !== null && window.matchMedia("(any-pointer: coarse)").matches && navigator.canShare?.({ files: [poster.file] }) === true;

  return (
    <div className="mt-10 gap-x-16 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
      <div>
        <label htmlFor="poster-award" className="label">Which award are you begging for?</label>
        <select id="poster-award" value={award} onChange={(event) => { setAward(event.target.value as CommunityAward); setTurn(0); }} className="field">
          {COMMUNITY_AWARD_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </select>

        <div className="mt-8">
          <NameLine
            id="poster-name"
            label={isClique ? "What is your clique called?" : "Sign your name, the way people call you"}
            value={name}
            onChange={(typed) => setName(typed.slice(0, LONGEST_NAME))}
            placeholder={isClique ? "Clique name" : "Your name"}
          />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={changeLine} className="btn btn-quiet btn-small">Change the line</button>
          <label className="btn btn-quiet btn-small cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3">
            {photo ? "Change the photo" : isClique ? "Add your photo together" : "Add your photo"}
            <input ref={photoInput} type="file" accept="image/*" onChange={(event) => void choosePhoto(event)} className="sr-only" />
          </label>
          {photo && <button type="button" onClick={removePhoto} className="btn btn-quiet btn-small">Take the photo off</button>}
        </div>
        <p role="status" className="sr-only">{turn > 0 && line}</p>
        <p className="mt-4 max-w-[48ch] text-muted">Your photo and your poster stay on this device. We never see them, and nobody is told you made one.</p>
      </div>

      <div className="mt-10 lg:mt-0">
        {/* The size is kept while the first poster is drawn, so nothing jumps. */}
        <div className="border-2 border-ink" style={{ aspectRatio: `${POSTER_WIDTH} / ${POSTER_HEIGHT}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- drawn on this device, so there is nothing to optimise */}
          {poster && <img ref={picture} src={poster.src} width={POSTER_WIDTH} height={POSTER_HEIGHT} alt={`Your poster: ${poster.shows}`} className="block w-full" />}
        </div>
        {error && <p role="alert" className="error mt-4">{error}</p>}
        {!signature ? <p className="mt-5 text-lead font-bold">Sign your name, and it&apos;s ready to share.</p> : poster && (
          // Nothing can be sent until the picture shows what was typed last.
          <div inert={!isCurrent} className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            {canShare
              ? <button type="button" onClick={() => void share(poster.file)} className="btn">Share on WhatsApp</button>
              : <a href={poster.src} download={poster.file.name} className="btn">Save the poster</a>}
            {canShare && <a href={poster.src} download={poster.file.name} className="link inline-flex min-h-11 items-center">Save the picture</a>}
            <a href={whatsAppLink(campaignMessage(award, isVoting, link()))} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
              {canShare ? "Send only the message" : "Open WhatsApp with the message"}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
