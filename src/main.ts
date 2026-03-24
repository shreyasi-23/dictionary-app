import "./style.css";

interface Definition {
  definition: string,
  example?: string,
  synonyms?: string[],
  antonyms?: string[]
}

interface Meaning {
  partOfSpeech: string,
  definitions: Definition[]
}

interface Phonetic {
  text?: string,
  audio?: string
}

interface DictionaryAPIResponse {
  word: string,
  phonetic?: string,
  phonetics: Phonetic[],
  origin?: string,
  meanings: Meaning[]
}

const dictionaryAPI = "https://api.dictionaryapi.dev/api/v2/entries/en_US/";

const searchWord = async (word: string): Promise<DictionaryAPIResponse[]> => {
  const response = await fetch(`${dictionaryAPI}${word}`);
  if (!response.ok) {
    throw new Error(`Word not found (status ${response.status})`);
  }
  const data : DictionaryAPIResponse[] = await response.json();
  return data;
};

const extractFromEntry = <K extends keyof DictionaryAPIResponse> (
  data: DictionaryAPIResponse[] | undefined,
  key: K
): DictionaryAPIResponse[K] | undefined => {
  return data?.[0]?.[key] ?? undefined;
};

const clearDefinitionsSection = (): HTMLElement => {
  const definitionsSection = document.getElementById(
    "definitions"
  ) as HTMLElement;
  definitionsSection.innerHTML = "";
  return definitionsSection;
};

const createDefinitionsHeading = (): HTMLElement => {
  const definitionsHeading: HTMLElement = document.createElement("h1");
  definitionsHeading.classList.add("text-2xl", "font-semibold");
  definitionsHeading.innerText = "Definitions";
  return definitionsHeading;
};

const createDefinitionDiv = (): HTMLElement => {
  const definitionDiv = document.createElement("div");
  definitionDiv.classList.add("bg-sky-50");
  return definitionDiv;
};

const createPartOfSpeechElement = (partOfSpeech: string): HTMLElement => {
  const partOfSpeechName: HTMLElement = document.createElement("p");
  partOfSpeechName.classList.add(
    "px-4",
    "py-2",
    "font-semibold",
    "text-white",
    "bg-sky-600",
  );
  partOfSpeechName.innerText = partOfSpeech;
  return partOfSpeechName;
};

const createDefinitionsList = (): HTMLElement => {
  const definitionsList: HTMLElement = document.createElement("ul");
  definitionsList.classList.add(
    "p-2",
    "ml-6",
    "font-light",
    "list-disc",
    "text-sky-700",
  );
  return definitionsList;
};

const createDefinitionItem = (definitionObj: Definition): HTMLElement => {
  const definitionsItem: HTMLElement = document.createElement("li");
  definitionsItem.innerText = definitionObj.definition;
  return definitionsItem;
};

const displayWordDefinition = (meanings: Meaning[] | undefined): void => {
  const definitionsSection: HTMLElement = clearDefinitionsSection();

  const definitionsHeading: HTMLElement = createDefinitionsHeading();
  definitionsSection.appendChild(definitionsHeading);

  meanings?.forEach((meaning: Meaning) => {
    const definitionDiv: HTMLElement = createDefinitionDiv();
    definitionsSection.appendChild(definitionDiv);

    const { partOfSpeech, definitions } = meaning;

    const partOfSpeechName: HTMLElement = createPartOfSpeechElement(partOfSpeech);
    definitionDiv.appendChild(partOfSpeechName);

    const definitionsList: HTMLElement = createDefinitionsList();
    definitionDiv.appendChild(definitionsList);

    const definitionListItems: HTMLElement[] = definitions.map(createDefinitionItem);
    definitionsList.append(...definitionListItems);
  });
};

const createPhoneticsSection = (): HTMLElement => {
  const phoneticsSection: HTMLElement = document.getElementById(
    "phonetics"
  ) as HTMLElement;
  phoneticsSection.innerHTML = "";
  phoneticsSection.classList.add("flex", "flex-col", "gap-4");
  return phoneticsSection;
};

const createPhoneticsHeading = (): HTMLElement => {
  const phoneticsHeading: HTMLElement = document.createElement("h1");
  phoneticsHeading.classList.add("text-2xl", "font-semibold");
  phoneticsHeading.innerText = "Phonetics";
  return phoneticsHeading;
};

const createPhoneticsDiv = (): HTMLElement => {
  const phoneticsDiv: HTMLElement = document.createElement("div");
  phoneticsDiv.classList.add("bg-stone-100");
  return phoneticsDiv;
};

const createPhoneticElement = (text: string): HTMLElement => {
  const phoneticText: HTMLElement = document.createElement("p");
  phoneticText.classList.add("px-4", "py-3", "text-white", "bg-stone-700");
  phoneticText.innerText = text;
  return phoneticText;
};

const createAudioControl = (): HTMLAudioElement => {
  const audioControl: HTMLAudioElement = document.createElement("audio");
  audioControl.style.width = "100%";
  audioControl.setAttribute("controls", "true");
  return audioControl;
};

const createAudioSource = (audio: string): HTMLSourceElement => {
  const source: HTMLSourceElement = document.createElement("source");
  source.setAttribute("src", audio);
  source.setAttribute("type", "audio/mpeg");
  return source;
};

const displayWordPhonetic = (phonetics: Phonetic[] | undefined): void => {
  const phoneticsSection: HTMLElement = createPhoneticsSection();

  const phoneticsHeading: HTMLElement = createPhoneticsHeading();
  phoneticsSection.appendChild(phoneticsHeading);

  phonetics?.forEach((phonetic: Phonetic) => {
    const { text, audio } = phonetic;

    if (!text || !audio) return;

    const phoneticsDiv: HTMLElement = createPhoneticsDiv();
    phoneticsSection.appendChild(phoneticsDiv);

    const phoneticText: HTMLElement = createPhoneticElement(text);
    phoneticsDiv.appendChild(phoneticText);

    const audioControl: HTMLAudioElement = createAudioControl();
    phoneticsDiv.appendChild(audioControl);

    const source: HTMLSourceElement = createAudioSource(audio);
    audioControl.appendChild(source);

    audioControl.appendChild(
      document.createTextNode(
        "Your browser does not support the audio element.",
      ),
    );
  });
};

const displayError = (message: string): void => {
  const definitionsSection: HTMLElement = clearDefinitionsSection();
  const error: HTMLElement = document.createElement("p");
  error.classList.add("p-4", "text-red-600", "font-semibold");
  error.innerText = message;
  definitionsSection.appendChild(error);
};

const inputWord = document.getElementById("input") as HTMLInputElement;
const submitBtn = document.getElementById("submit") as HTMLButtonElement;
submitBtn.addEventListener("click", async () => {
  const word: string = inputWord.value.trim();
  if (!word) return;

  try {
    const data = await searchWord(word);
    const meanings = extractFromEntry(data, "meanings");
    displayWordDefinition(meanings);
    const phonetics = extractFromEntry(data, "phonetics");
    displayWordPhonetic(phonetics);
  } catch (error) {
    displayError("Could not find the word. Please try another.");
  }
});
