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

const displayWordDefinition = (meanings: Meaning[] | undefined): void => {
  const definitionsSection = document.getElementById(
    "definitions"
  ) as HTMLElement;
  definitionsSection.innerHTML = "";

  definitionsSection.innerHTML += `
    <h1 class="text-2xl font-semibold">Definitions</h1>
  `;

  meanings?.forEach((meaning: Meaning) => {
    const definitionItems = meaning.definitions
      .map((def) => `<li>${def.definition}</li>`)
      .join("");

    definitionsSection.innerHTML += `
      <div class="bg-sky-50">
        <p class="px-4 py-2 font-semibold text-white bg-sky-600">
          ${meaning.partOfSpeech}
        </p>
        <ul class="p-2 ml-6 font-light list-disc text-sky-700">
          ${definitionItems}
        </ul>
      </div>
    `;
  });
};

const displayWordPhonetic = (phonetics: Phonetic[] | undefined): void => {
  const phoneticsSection = document.getElementById(
    "phonetics"
  ) as HTMLElement;
  phoneticsSection.innerHTML = "";
  phoneticsSection.classList.add("flex", "flex-col", "gap-4");

  phoneticsSection.innerHTML += `
    <h1 class="text-2xl font-semibold">Phonetics</h1>
  `;

  phonetics?.forEach((phonetic: Phonetic) => {
    if (!phonetic.text || !phonetic.audio) return;

    phoneticsSection.innerHTML += `
      <div class="bg-stone-100">
        <p class="px-4 py-3 text-white bg-stone-700">${phonetic.text}</p>
        <audio style="width: 100%" controls>
          <source src="${phonetic.audio}" type="audio/mpeg">
          Your browser does not support the audio element.
        </audio>
      </div>
    `;
  });
};

const displayError = (message: string): void => {
  const definitionsSection = document.getElementById(
    "definitions"
  ) as HTMLElement;
  definitionsSection.innerHTML = `
    <p class="p-4 text-red-600 font-semibold">${message}</p>
  `;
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
