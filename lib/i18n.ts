// All text shown or spoken by the app, in English and Urdu.
// The Urdu object must have exactly the same keys, and TypeScript checks this.
import type { ErrorCode } from "./errors";

export type Lang = "en" | "ur";

const errorsEn: Record<ErrorCode, string> = {
  offline: "There is no internet connection. Please connect and try again.",
  timeout: "This is taking too long. Please try again.",
  busy: "The AI service is very busy right now. Please try again in a minute.",
  quota: "The free limit has been reached for now. Please try again later.",
  too_many: "That was too many photos in a short time. Please wait one minute.",
  invalid_reply: "I could not understand the result. Please take another photo.",
  bad_photo: "I could not open that file. Please choose a photo.",
  bad_input: "Something is missing. Please go back and try again.",
  server: "Something went wrong. Please try again.",
};

const errorsUr: Record<ErrorCode, string> = {
  offline: "انٹرنیٹ نہیں چل رہا۔ انٹرنیٹ سے جڑ کر دوبارہ کوشش کریں۔",
  timeout: "بہت دیر لگ رہی ہے۔ دوبارہ کوشش کریں۔",
  busy: "اے آئی سروس ابھی بہت مصروف ہے۔ ایک منٹ بعد دوبارہ کوشش کریں۔",
  quota: "ابھی مفت استعمال کی حد پوری ہو گئی ہے۔ کچھ دیر بعد دوبارہ کوشش کریں۔",
  too_many: "کم وقت میں بہت زیادہ تصاویر بھیجی گئیں۔ ایک منٹ انتظار کریں۔",
  invalid_reply: "نتیجہ سمجھ نہیں آیا۔ ایک اور تصویر لیں۔",
  bad_photo: "یہ فائل نہیں کھل سکی۔ کوئی تصویر چنیں۔",
  bad_input: "کچھ معلومات کم ہیں۔ واپس جا کر دوبارہ کوشش کریں۔",
  server: "کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔",
};

const en = {
  appName: "Vision Mate AI",
  tagline: "A voice assistant for everyday tasks",
  otherLanguage: "اردو",
  voiceOn: "Voice on",
  voiceOff: "Voice off",
  back: "Back",
  home: "Home",
  help: "Help, privacy and install",
  repeat: "Repeat",
  tryAgain: "Try again",
  stopVoice: "Stop voice",
  errors: errorsEn,
  homeScreen: {
    find: "Find",
    findHint: "Keys, glasses, phone and more",
    cash: "Cash",
    cashHint: "Add up your banknotes",
    read: "Read",
    readHint: "Letters, bills and labels",
    notice:
      "Photos are sent to Google's AI service. Do not photograph ID cards or bank cards. This app can make mistakes, and it is not a walking aid.",
  },
  photo: {
    take: "Take photo",
    upload: "Choose a photo",
    sample: "Try a sample photo",
    starting: "Starting the camera",
    ready: "Camera ready",
    preview: "Live camera view",
    denied: "The camera is not available. You can choose a photo instead.",
  },
  mic: {
    start: "Speak",
    listening: "Listening. Tap to stop.",
    failed: "I did not hear that. Please try again, or type instead.",
  },
};

export type Strings = typeof en;

const ur: Strings = {
  appName: "ویژن میٹ اے آئی",
  tagline: "روزمرہ کے کاموں کے لیے آواز والا مددگار",
  otherLanguage: "English",
  voiceOn: "آواز آن",
  voiceOff: "آواز بند",
  back: "واپس",
  home: "شروع",
  help: "مدد، رازداری اور انسٹال",
  repeat: "دوبارہ سنیں",
  tryAgain: "دوبارہ کوشش کریں",
  stopVoice: "آواز روکیں",
  errors: errorsUr,
  homeScreen: {
    find: "تلاش",
    findHint: "چابیاں، عینک، فون اور دوسری چیزیں",
    cash: "رقم",
    cashHint: "اپنے نوٹ گنیں",
    read: "پڑھیں",
    readHint: "خط، بل اور لیبل",
    notice:
      "تصاویر گوگل کی اے آئی سروس کو بھیجی جاتی ہیں۔ شناختی کارڈ یا بینک کارڈ کی تصویر نہ لیں۔ یہ ایپ غلطی کر سکتی ہے، اور یہ چلنے میں مدد کے لیے نہیں ہے۔",
  },
  photo: {
    take: "تصویر لیں",
    upload: "تصویر چنیں",
    sample: "نمونے کی تصویر آزمائیں",
    starting: "کیمرا کھل رہا ہے",
    ready: "کیمرا تیار ہے",
    preview: "کیمرے کا منظر",
    denied: "کیمرا دستیاب نہیں ہے۔ آپ موجودہ تصویر چن سکتے ہیں۔",
  },
  mic: {
    start: "بولیں",
    listening: "سن رہا ہوں۔ روکنے کے لیے دبائیں۔",
    failed: "آواز سمجھ نہیں آئی۔ دوبارہ بولیں، یا لکھ دیں۔",
  },
};

export const strings: Record<Lang, Strings> = { en, ur };

/** Guesses whether text should be spoken in Urdu or English, from its letters. */
export function detectLang(text: string): Lang {
  const urduLetters = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latinLetters = text.match(/[A-Za-z]/g)?.length ?? 0;
  return urduLetters > latinLetters ? "ur" : "en";
}
