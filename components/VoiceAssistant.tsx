"use client";

import { useEffect, useRef, useState } from "react";

type WeatherResponse = {
  location: { name: string };
  current: {
    temp: number;
    description: string;
    humidity: number;
    wind_speed: number;
  };
};

type Props = {
  onAskWeather: (query: string) => void;
  latestWeather: WeatherResponse | null;
};

type Language = "en" | "hi" | "te";

declare global {
  interface Window {
    webkitSpeechRecognition?: any;
  }
}

export default function VoiceAssistant({ onAskWeather, latestWeather }: Props) {
  const [lang, setLang] = useState<Language>("en");
  const [listening, setListening] = useState(false);
  const [support, setSupport] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      setSupport(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript as string;
        onAskWeather(transcript);
        speakWeatherRequest(transcript);
      };
      recognitionRef.current = rec;
    }
  }, [onAskWeather]);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length) {
        setVoices(v);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null as any;
    };
  }, []);


  const langCode = (l: Language) => {
    if (l === "hi") return "hi-IN";
    if (l === "te") return "te-IN";
    return "en-IN";
  };

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!("speechSynthesis" in window)) return;

    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langCode(lang);

    // Try to pick a voice that matches the selected language (especially Telugu)
    if (voices && voices.length) {
      const targetLangPrefix =
        lang === "te" ? "te" : lang === "hi" ? "hi" : "en";

      const match =
        voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetLangPrefix)
        ) ||
        voices.find((v) =>
          v.lang.toLowerCase().includes(targetLangPrefix)
        );

      if (match) {
        utter.voice = match;
      }
    }

    synth.cancel();
    synth.speak(utter);
  };

  const speakWeatherRequest = (place: string) => {
    if (lang === "en") {
      speak(`Searching weather for ${place}`);
    } else if (lang === "hi") {
      speak(`${place} के मौसम की जानकारी ला रहा हूँ`);
    } else {
      speak(`${place} వాతావరణాన్ని తెస్తున్నాను`);
    }
  };

  const speakWeatherSummary = () => {
    if (!latestWeather) {
      if (lang === "en") speak("No weather data yet. Please search a city.");
      else if (lang === "hi")
        speak("अभी डेटा नहीं है, कृपया पहले कोई शहर खोजें।");
      else speak("ఇంకా డేటా లేదు, ముందుగా ఒక నగరాన్ని వెతకండి.");
      return;
    }

    const { location, current } = latestWeather;
    const temp = Math.round(current.temp);
    const desc = current.description || "";

    if (lang === "en") {
      speak(
        `Current weather in ${location.name}. ${temp} degrees Celsius. ${desc} Humidity ${current.humidity} percent and wind speed ${current.wind_speed.toFixed(
          1
        )} meters per second.`
      );
    } else if (lang === "hi") {
      speak(
        `${location.name} में मौजूदा तापमान ${temp} डिग्री सेल्सियस है। ${desc} आर्द्रता ${current.humidity} प्रतिशत और हवा की रफ़्तार ${current.wind_speed.toFixed(
          1
        )} मीटर प्रति सेकंड है।`
      );
    } else {
      speak(
        `${location.name} లో ప్రస్తుత ఉష్ణోగ్రత ${temp} డిగ్రీల సెల్సియస్. ${desc} ఆర్ద్రత ${current.humidity} శాతం, గాలి వేగం ${current.wind_speed.toFixed(
          1
        )} మీటర్లు ప్రతి సెకండ్.`
      );
    }
  };

  const toggleListening = () => {
    if (!support || !recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = langCode(lang);
      recognitionRef.current.start();
    }
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h3 className="text-sm font-semibold md:text-base">
          🎙️ Voice Assistant
        </h3>
        <p className="text-xs text-slate-300">
          Speak your city name and get weather in{" "}
          <span className="font-semibold">English / Hindi / Telugu</span>.
        </p>
      </div>

      {!support && (
        <p className="rounded-2xl bg-slate-800/70 p-3 text-[0.7rem] text-amber-200">
          Your browser does not support voice recognition. Try using Chrome on
          desktop or Android.
        </p>
      )}

      <div className="grid grid-cols-3 gap-2 text-xs">
        <button
          type="button"
          onClick={() => setLang("en")}
          className={`rounded-full px-2 py-1.5 font-medium ${
            lang === "en"
              ? "bg-sky-500 text-slate-950 shadow-glow"
              : "bg-slate-800 text-slate-200"
          }`}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => setLang("hi")}
          className={`rounded-full px-2 py-1.5 font-medium ${
            lang === "hi"
              ? "bg-sky-500 text-slate-950 shadow-glow"
              : "bg-slate-800 text-slate-200"
          }`}
        >
          हिंदी
        </button>
        <button
          type="button"
          onClick={() => setLang("te")}
          className={`rounded-full px-2 py-1.5 font-medium ${
            lang === "te"
              ? "bg-sky-500 text-slate-950 shadow-glow"
              : "bg-slate-800 text-slate-200"
          }`}
        >
          తెలుగు
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 rounded-2xl bg-slate-950/80 p-3 text-xs">
        <button
          type="button"
          disabled={!support}
          onClick={toggleListening}
          className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-2 font-semibold transition ${
            listening
              ? "bg-rose-500 text-slate-950 shadow-glow"
              : "bg-sky-500 text-slate-950 hover:bg-sky-400"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {listening ? "Listening..." : "Tap & Speak City Name"}
        </button>

        <button
          type="button"
          onClick={speakWeatherSummary}
          className="rounded-2xl bg-slate-800 px-3 py-2 text-[0.75rem] font-medium text-sky-100 transition hover:bg-slate-700"
        >
          🔊 Speak Latest Weather Summary
        </button>

        <p className="text-[0.7rem] text-slate-400">
          Example voice commands:
          <br />
          <span className="text-slate-200">
            • &quot;Hyderabad weather&quot;
            <br />
            • &quot;Mumbai&quot; / &quot;Delhi&quot;
          </span>
        </p>
      </div>
    </div>
  );
}
