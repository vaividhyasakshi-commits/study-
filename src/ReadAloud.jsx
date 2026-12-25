import React, { useState, useEffect, useRef } from "react";

export default function ReadAloud({ items, lang }) {
    const [selected, setSelected] = useState("0");
    const [speed, setSpeed] = useState(1);
    const [voices, setVoices] = useState([]);
    const [voiceName, setVoiceName] = useState("");
    const [status, setStatus] = useState("idle");

    const activeRun = useRef(0);
    const currentSpeech = useRef(null);

    const supported =
        typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window;

    const hi = lang === "hi";
    const tr = (en, hinglish) => hi ? hinglish : en;

    useEffect(() => {
        if (!supported) return;

        const synth = window.speechSynthesis;

        const refresh = () => {
            setVoices(synth.getVoices());
        };

        refresh();

        synth.addEventListener("voiceschanged", refresh);

        return () => {
            activeRun.current += 1;
            synth.cancel();
            synth.removeEventListener("voiceschanged", refresh);
        };
    }, [supported]);

    useEffect(() => {
        if (!supported) return;

        activeRun.current += 1;
        window.speechSynthesis.cancel();
        currentSpeech.current = null;
        setStatus("idle");
    }, [selected, lang, voiceName, speed, supported]);

    if (!supported) {
        return (
            <div className="speech-panel">
                Read aloud is not supported by this browser.
            </div>
        );
    }

    function stop() {
        activeRun.current += 1;
        window.speechSynthesis.cancel();
        currentSpeech.current = null;
        setStatus("idle");
    }

    function play() {
        const synth = window.speechSynthesis;
        const run = ++activeRun.current;

        synth.cancel();

        const content = items[Number(selected)]?.text || "";

        if (!content.trim()) return;

        const chunks = [];
        let chunk = "";

        for (const word of content.split(/\s+/)) {
            if ((chunk + " " + word).length > 180 && chunk) {
                chunks.push(chunk);
                chunk = word;
            } else {
                chunk += (chunk ? " " : "") + word;
            }
        }

        if (chunk) chunks.push(chunk);

        const availableVoices = synth.getVoices();

        const voice =
            availableVoices.find(v => v.voiceURI === voiceName) ||
            availableVoices.find(v => v.lang === "en-IN") ||
            availableVoices.find(v => v.lang === "en-GB") ||
            availableVoices.find(v => v.lang.startsWith("en"));

        let index = 0;

        const speakNext = () => {
            if (activeRun.current !== run) return;

            if (index >= chunks.length) {
                currentSpeech.current = null;
                setStatus("idle");
                return;
            }

            const speech = new SpeechSynthesisUtterance(
                chunks[index++]
            );

            speech.lang = voice?.lang || "en-IN";
            speech.rate = speed;
            speech.pitch = 1;

            if (voice) speech.voice = voice;

            speech.onend = speakNext;

            speech.onerror = () => {
                if (activeRun.current === run) {
                    setStatus("error");
                }
            };

            currentSpeech.current = speech;
            synth.speak(speech);
        };

        setStatus("playing");
        speakNext();
    }

    function pauseOrResume() {
        const synth = window.speechSynthesis;

        if (status === "paused") {
            synth.resume();
            setStatus("playing");
        } else {
            synth.pause();
            setStatus("paused");
        }
    }

    return (
        <section className="speech-panel">
            <div className="speech-heading">
                <span className="speech-symbol">🔊</span>
                <div>
                    <h3>{tr("Read Aloud", "Sunkar padho")}</h3>
                    <p>
                        {tr(
                            "Listen to your study material.",
                            "Apne study material ko sunkar samjho."
                        )}
                    </p>
                </div>
            </div>

            <label className="speech-label">
                {tr("Choose content", "Kya sunna hai?")}
            </label>

            <select
                value={selected}
                onChange={e => setSelected(e.target.value)}
            >
                {items.map((item, i) => (
                    <option value={i} key={i}>
                        {item.label}
                    </option>
                ))}
            </select>

            <label className="speech-label">
                {tr("Reading voice", "Voice choose karo")}
            </label>

            <select
                value={voiceName}
                onChange={e => setVoiceName(e.target.value)}
            >
                <option value="">Automatic English Voice</option>

                {voices.map(v => (
                    <option
                        key={v.voiceURI}
                        value={v.voiceURI}
                    >
                        {v.name} - {v.lang}
                    </option>
                ))}
            </select>

            <div className="speech-speed">
                <label>
                    {tr("Reading speed", "Bolne ki speed")}
                </label>

                <select
                    value={speed}
                    onChange={e => setSpeed(Number(e.target.value))}
                >
                    <option value="0.75">0.75x - Slow</option>
                    <option value="0.9">0.90x</option>
                    <option value="1">1.0x - Normal</option>
                    <option value="1.15">1.15x</option>
                    <option value="1.25">1.25x - Fast</option>
                </select>
            </div>

            <div className="speech-buttons">
                <button className="primary" onClick={play}>
                    ▶ {tr("Listen", "Sunna shuru karo")}
                </button>

                <button
                    className="secondary"
                    onClick={pauseOrResume}
                    disabled={
                        status !== "playing" &&
                        status !== "paused"
                    }
                >
                    {status === "paused"
                        ? "▶ Resume"
                        : "⏸ Pause"}
                </button>

                <button
                    className="secondary"
                    onClick={stop}
                    disabled={
                        status !== "playing" &&
                        status !== "paused"
                    }
                >
                    ■ Stop
                </button>
            </div>

            <div className="speech-status" role="status">
                {status === "playing" && "🔊 Reading aloud..."}
                {status === "paused" && "⏸ Paused"}
                {status === "error" &&
                    "Voice playback failed. Try another voice."}
            </div>
        </section>
    );
}
