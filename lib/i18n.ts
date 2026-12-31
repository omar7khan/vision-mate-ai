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
    sample: "Try a sample picture",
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
  result: "Result",
  photoProblems: {
    dark: "The photo is too dark. Turn on a light and take another photo.",
    blurry: "The photo is blurry. Hold the phone still and take another photo.",
    blocked: "Something is blocking the camera. Check for a finger on the lens, and take another photo.",
  },
  find: {
    question: "What are you looking for?",
    typeLabel: "Or type an item",
    next: "Next",
    checkAgain: "Check again",
    another: "Find another item",
    // Each quick choice has the words for the photo step and for the answer.
    items: {
      keys: { button: "Keys", subject: "Your keys", verb: "are" },
      glasses: { button: "Glasses", subject: "Your glasses", verb: "are" },
      phone: { button: "Phone", subject: "Your phone", verb: "is" },
      bottle: { button: "Bottle", subject: "Your bottle", verb: "is" },
      remote: { button: "Remote", subject: "Your remote", verb: "is" },
      wallet: { button: "Wallet", subject: "Your wallet", verb: "is" },
    },
    photoTitle: (item: string) => `Take a photo to find: ${item}`,
    looking: (item: string) => `Looking for: ${item}`,
    places: {
      upper: { left: "on the upper left", centre: "at the top, in the centre", right: "on the upper right" },
      middle: { left: "on the left", centre: "in the centre", right: "on the right" },
      lower: { left: "on the lower left", centre: "at the bottom, in the centre", right: "on the lower right" },
    },
    foundQuick: (subject: string, verb: string, place: string) => `${subject} ${verb} ${place}.`,
    foundOther: (name: string, place: string) => `I found ${name}, ${place}.`,
    comma: ", ",
    several: (count: number) => `I can see ${count}. This is the clearest one.`,
    notFound: (name: string) => `I cannot see this in the photo: ${name}.`,
    unsure: "I am not sure. Move a little closer and take another photo.",
  },
  cash: {
    photoTitle: "Take a photo of your cash",
    advice: "Lay the notes flat, with no note on top of another. This app cannot check if a note is genuine.",
    looking: "Counting your cash",
    total: (amount: string) => `${amount} rupees in total:`,
    group: (value: number, count: number) =>
      count === 1 ? `one note of ${value}` : `${count} notes of ${value}`,
    stop: ".",
    unclear: (count: number) =>
      `${count === 1 ? "One note is" : `${count} notes are`} unclear, so the total may be incomplete. Please take another photo.`,
    maybeIncomplete: "The total may be incomplete.",
    allUnclear: "I can see notes, but I cannot read them. Move closer and take another photo.",
    noNotes: "I cannot see any Pakistani banknotes in the photo.",
    unsure: "I am not sure about these notes. Spread them out and take another photo.",
    expectedLabel: "How much should there be? (optional)",
    compare: "Compare",
    badAmount: "Please type the amount in numbers.",
    match: "This matches the amount you expected.",
    short: (amount: string) => `This is ${amount} rupees short.`,
    extra: (amount: string) => `This is ${amount} rupees extra.`,
  },
  read: {
    photoTitle: "Take a photo of the text",
    advice: "Hold the phone flat above the page, about 30 centimetres away.",
    looking: "Reading the text",
    readAll: "Read everything",
    unclearWord: "unclear",
    someUnclear: "Some parts are unclear.",
    urduNumbers: "I can misread Urdu numbers, so please check important ones with someone.",
    medicine: "This is only what is printed. Please confirm with a pharmacist.",
    noText: "I cannot see any printed text in the photo.",
    unsure: "Most of the text is unclear. Move closer, hold still and take another photo.",
    askLabel: "Ask a question about this text",
    ask: "Ask",
    asking: "Looking for the answer",
    notInText: "The text does not say that.",
    fullText: "Full text",
  },
  helpScreen: {
    title: "Help",
    sections: [
      {
        heading: "Add to home screen: Android",
        steps: [
          "Open this site in Chrome.",
          "Tap the three-dot menu at the top right.",
          "Tap Add to Home screen, then tap Install.",
        ],
      },
      {
        heading: "Add to home screen: iPhone",
        steps: [
          "Open this site in Safari.",
          "Tap the Share button.",
          "Scroll down, tap Add to Home Screen, then tap Add.",
        ],
      },
      {
        heading: "Using TalkBack or VoiceOver",
        steps: [
          "Turn the app voice off with the Voice button at the top, so two voices do not speak together.",
          "Results are still announced by your screen reader.",
        ],
      },
      {
        heading: "Your privacy",
        steps: [
          "This app does not save your photos.",
          "Photos and questions are sent to Google's AI service to get an answer.",
          "On the free tier, Google may use this data to improve its products.",
          "Your voice is turned into text by your browser, which may send it to Google or Apple.",
          "Text may be sent to Google to create speech, if your phone has no voice for the language.",
          "Do not photograph ID cards or bank cards.",
        ],
      },
      {
        heading: "What this app cannot do",
        steps: [
          "It can make mistakes. Check important information with a person you trust.",
          "It is not a walking or mobility aid. Do not use it to move around safely.",
          "It cannot check if a banknote is genuine.",
          "It does not give medical advice. Ask a pharmacist or doctor.",
        ],
      },
    ],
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
  result: "نتیجہ",
  photoProblems: {
    dark: "تصویر میں اندھیرا ہے۔ بتی جلا کر ایک اور تصویر لیں۔",
    blurry: "تصویر دھندلی ہے۔ فون کو سیدھا اور ساکن رکھ کر ایک اور تصویر لیں۔",
    blocked: "کیمرے کے سامنے کچھ آ رہا ہے۔ دیکھ لیں کہ انگلی کیمرے پر نہ ہو، پھر ایک اور تصویر لیں۔",
  },
  find: {
    question: "آپ کیا ڈھونڈ رہے ہیں؟",
    typeLabel: "یا چیز کا نام لکھیں",
    next: "آگے",
    checkAgain: "دوبارہ دیکھیں",
    another: "دوسری چیز ڈھونڈیں",
    items: {
      keys: { button: "چابیاں", subject: "آپ کی چابیاں", verb: "ہیں" },
      glasses: { button: "عینک", subject: "آپ کی عینک", verb: "ہے" },
      phone: { button: "فون", subject: "آپ کا فون", verb: "ہے" },
      bottle: { button: "بوتل", subject: "آپ کی بوتل", verb: "ہے" },
      remote: { button: "ریموٹ", subject: "آپ کا ریموٹ", verb: "ہے" },
      wallet: { button: "بٹوہ", subject: "آپ کا بٹوہ", verb: "ہے" },
    },
    photoTitle: (item) => `تلاش کے لیے تصویر لیں: ${item}`,
    looking: (item) => `تلاش جاری ہے: ${item}`,
    places: {
      upper: { left: "اوپر بائیں طرف", centre: "اوپر درمیان میں", right: "اوپر دائیں طرف" },
      middle: { left: "بائیں طرف", centre: "بالکل درمیان میں", right: "دائیں طرف" },
      lower: { left: "نیچے بائیں طرف", centre: "نیچے درمیان میں", right: "نیچے دائیں طرف" },
    },
    foundQuick: (subject, verb, place) => `${subject} ${place} ${verb}۔`,
    foundOther: (name, place) => `یہ چیز مل گئی: ${name}، ${place}۔`,
    comma: "، ",
    several: (count) => `ایسی ${count} چیزیں نظر آ رہی ہیں۔ یہ سب سے واضح ہے۔`,
    notFound: (name) => `یہ چیز تصویر میں نظر نہیں آ رہی: ${name}۔`,
    unsure: "مجھے یقین نہیں ہے۔ تھوڑا قریب جا کر ایک اور تصویر لیں۔",
  },
  cash: {
    photoTitle: "اپنی رقم کی تصویر لیں",
    advice: "نوٹ سیدھے رکھیں، ایک دوسرے کے اوپر نہ ہوں۔ یہ ایپ نہیں بتا سکتی کہ نوٹ اصلی ہے یا نہیں۔",
    looking: "رقم گنی جا رہی ہے",
    total: (amount) => `کل ${amount} روپے:`,
    group: (value, count) => (count === 1 ? `${value} کا ایک نوٹ` : `${value} کے ${count} نوٹ`),
    stop: "۔",
    unclear: (count) =>
      `${count === 1 ? "ایک نوٹ واضح نہیں ہے" : `${count} نوٹ واضح نہیں ہیں`}، اس لیے کل رقم ادھوری ہو سکتی ہے۔ ایک اور تصویر لیں۔`,
    maybeIncomplete: "کل رقم ادھوری ہو سکتی ہے۔",
    allUnclear: "نوٹ نظر آ رہے ہیں، لیکن پڑھے نہیں جا رہے۔ قریب سے ایک اور تصویر لیں۔",
    noNotes: "تصویر میں کوئی پاکستانی نوٹ نظر نہیں آ رہا۔",
    unsure: "مجھے ان نوٹوں کا یقین نہیں ہے۔ نوٹ الگ الگ رکھ کر ایک اور تصویر لیں۔",
    expectedLabel: "کتنی رقم ہونی چاہیے؟ (ضروری نہیں)",
    compare: "موازنہ کریں",
    badAmount: "رقم ہندسوں میں لکھیں۔",
    match: "رقم پوری ہے۔",
    short: (amount) => `${amount} روپے کم ہیں۔`,
    extra: (amount) => `${amount} روپے زیادہ ہیں۔`,
  },
  read: {
    photoTitle: "لکھائی کی تصویر لیں",
    advice: "فون کو کاغذ کے اوپر سیدھا رکھیں، تقریباً ایک فٹ کے فاصلے پر۔",
    looking: "لکھائی پڑھی جا رہی ہے",
    readAll: "پورا پڑھیں",
    unclearWord: "غیر واضح",
    someUnclear: "کچھ حصے واضح نہیں ہیں۔",
    urduNumbers: "اردو کے ہندسے پڑھنے میں غلطی ہو سکتی ہے، اس لیے اہم نمبر کسی سے چیک کروا لیں۔",
    medicine: "یہ صرف وہی ہے جو لکھا ہوا ہے۔ فارماسسٹ سے ضرور تصدیق کریں۔",
    noText: "تصویر میں کوئی چھپی ہوئی لکھائی نظر نہیں آ رہی۔",
    unsure: "زیادہ تر لکھائی واضح نہیں ہے۔ قریب سے، فون ساکن رکھ کر ایک اور تصویر لیں۔",
    askLabel: "اس لکھائی کے بارے میں سوال پوچھیں",
    ask: "پوچھیں",
    asking: "جواب ڈھونڈا جا رہا ہے",
    notInText: "یہ بات اس لکھائی میں نہیں ہے۔",
    fullText: "پوری لکھائی",
  },
  helpScreen: {
    title: "مدد",
    sections: [
      {
        heading: "ہوم اسکرین پر لگائیں: اینڈرائیڈ",
        steps: [
          "یہ سائٹ کروم میں کھولیں۔",
          "اوپر تین نقطوں والا مینو دبائیں۔",
          "Add to Home screen دبائیں، پھر Install دبائیں۔",
        ],
      },
      {
        heading: "ہوم اسکرین پر لگائیں: آئی فون",
        steps: [
          "یہ سائٹ سفاری میں کھولیں۔",
          "Share کا بٹن دبائیں۔",
          "نیچے جا کر Add to Home Screen دبائیں، پھر Add دبائیں۔",
        ],
      },
      {
        heading: "ٹاک بیک یا وائس اوور کے ساتھ",
        steps: [
          "اوپر آواز والے بٹن سے ایپ کی آواز بند کر دیں، تاکہ دو آوازیں ایک ساتھ نہ بولیں۔",
          "نتیجہ پھر بھی آپ کا اسکرین ریڈر سنائے گا۔",
        ],
      },
      {
        heading: "آپ کی رازداری",
        steps: [
          "یہ ایپ آپ کی تصاویر محفوظ نہیں کرتی۔",
          "جواب کے لیے تصاویر اور سوال گوگل کی اے آئی سروس کو بھیجے جاتے ہیں۔",
          "مفت استعمال میں گوگل یہ ڈیٹا اپنی سروسز بہتر بنانے کے لیے استعمال کر سکتا ہے۔",
          "آپ کی آواز کو آپ کا براؤزر لکھائی میں بدلتا ہے، اور اسے گوگل یا ایپل کو بھیج سکتا ہے۔",
          "اگر فون میں اس زبان کی آواز نہ ہو تو آواز بنانے کے لیے لکھائی گوگل کو بھیجی جا سکتی ہے۔",
          "شناختی کارڈ یا بینک کارڈ کی تصویر نہ لیں۔",
        ],
      },
      {
        heading: "یہ ایپ کیا نہیں کر سکتی",
        steps: [
          "یہ غلطی کر سکتی ہے۔ اہم معلومات کسی قابلِ اعتماد شخص سے ضرور پوچھ لیں۔",
          "یہ چلنے پھرنے میں مدد کے لیے نہیں ہے۔ راستہ دیکھنے کے لیے استعمال نہ کریں۔",
          "یہ نہیں بتا سکتی کہ نوٹ اصلی ہے یا نقلی۔",
          "یہ طبی مشورہ نہیں دیتی۔ فارماسسٹ یا ڈاکٹر سے پوچھیں۔",
        ],
      },
    ],
  },
};

export const strings: Record<Lang, Strings> = { en, ur };

/** Guesses whether text should be spoken in Urdu or English, from its letters. */
export function detectLang(text: string): Lang {
  const urduLetters = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latinLetters = text.match(/[A-Za-z]/g)?.length ?? 0;
  return urduLetters > latinLetters ? "ur" : "en";
}
