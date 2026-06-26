const replacementMarkers = ["�"];
const latinMarkers = ["ì", "ê", "ë", "í", "ã", "Â"];
const koreanChunkMarkers = ["꾩", "몄", "댁", "쒖", "덈", "긽", "땲"];
const cjkMarkers = ["洹", "臾", "遺", "醫", "紐"];
const extendedMarkers = ["湲", "닠", "뼇", "곗", "빞", "?", "?ㅼ", "?곗", "???"];

export const mojibakeMarkers = [
  ...replacementMarkers,
  ...latinMarkers,
  ...koreanChunkMarkers,
  ...cjkMarkers,
  ...extendedMarkers,
];

function countOccurrences(text, marker) {
  if (!marker) return 0;
  let count = 0;
  let index = 0;
  while ((index = text.indexOf(marker, index)) !== -1) {
    count += 1;
    index += marker.length;
  }
  return count;
}

export function scoreText(text) {
  const value = String(text ?? "");
  const matchedMarkers = [];
  let score = 0;

  for (const marker of replacementMarkers) {
    const count = countOccurrences(value, marker);
    if (count) {
      score += count * 10;
      matchedMarkers.push({ marker, count, weight: 10 });
    }
  }

  for (const marker of latinMarkers) {
    const count = countOccurrences(value, marker);
    if (count) {
      score += count * 4;
      matchedMarkers.push({ marker, count, weight: 4 });
    }
  }

  for (const marker of koreanChunkMarkers) {
    const count = countOccurrences(value, marker);
    if (count) {
      score += count * 5;
      matchedMarkers.push({ marker, count, weight: 5 });
    }
  }

  for (const marker of cjkMarkers) {
    const count = countOccurrences(value, marker);
    if (count) {
      score += count * 4;
      matchedMarkers.push({ marker, count, weight: 4 });
    }
  }

  for (const marker of extendedMarkers) {
    const count = countOccurrences(value, marker);
    if (count) {
      score += count * 4;
      matchedMarkers.push({ marker, count, weight: 4 });
    }
  }

  const hangulCount = value.match(/[가-힣]/g)?.length ?? 0;
  score = Math.max(0, score - hangulCount * 0.5);

  const hasCjkMarker = matchedMarkers.some((entry) => cjkMarkers.includes(entry.marker) || extendedMarkers.includes(entry.marker));
  const hasKoreanChunk = matchedMarkers.some((entry) => koreanChunkMarkers.includes(entry.marker) || extendedMarkers.includes(entry.marker));
  if (hasCjkMarker && hasKoreanChunk && score > 0 && score < 8) score = 8;

  return {
    score,
    status: score >= 20 ? "CORRUPTED" : score >= 8 ? "SUSPECT" : "OK",
    matchedMarkers,
    sampleText: value.slice(0, 180),
  };
}

function walkStrings(value, path = "$", output = []) {
  if (typeof value === "string") {
    output.push({ path, value });
    return output;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => walkStrings(item, `${path}[${index}]`, output));
    return output;
  }

  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      walkStrings(item, `${path}.${key}`, output);
    }
  }

  return output;
}

export function inspectRecordEncoding(record) {
  const fields = walkStrings(record);
  if (!fields.length) {
    return {
      status: "OK",
      maxFieldPath: null,
      maxFieldScore: 0,
      avgFieldScore: 0,
      matchedMarkers: [],
      sampleText: "",
    };
  }

  const scored = fields.map((field) => ({
    ...field,
    result: scoreText(field.value),
  }));
  const max = scored.reduce((best, item) => item.result.score > best.result.score ? item : best, scored[0]);
  const avgFieldScore = scored.reduce((sum, item) => sum + item.result.score, 0) / scored.length;
  const status = max.result.score >= 20 ? "CORRUPTED" : avgFieldScore >= 8 || max.result.score >= 8 ? "SUSPECT" : "OK";
  const markerMap = new Map();

  for (const item of scored) {
    for (const marker of item.result.matchedMarkers) {
      markerMap.set(marker.marker, (markerMap.get(marker.marker) ?? 0) + marker.count);
    }
  }

  return {
    status,
    maxFieldPath: max.path,
    maxFieldScore: max.result.score,
    avgFieldScore,
    matchedMarkers: [...markerMap.entries()].map(([marker, count]) => ({ marker, count })),
    sampleText: max.value.slice(0, 220),
  };
}

export function stripBom(text) {
  return text.replace(/^\uFEFF/, "");
}

export function assertMojibakeChecker() {
  const cases = [
    {
      name: "normal korean",
      text: "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다.",
      expected: "OK",
    },
    {
      name: "corrupted korean",
      text: "AI 湲곗닠? ?ㅼ뼇???곗뾽 遺꾩빞",
      expected: "CORRUPTED",
    },
    {
      name: "suspect mixed",
      text: "臾몄옣 분석 결과",
      expected: "SUSPECT",
    },
    {
      name: "normal hanja",
      text: "문서 분석 文書 테스트",
      expected: "OK",
    },
  ];

  const results = cases.map((item) => ({
    ...item,
    actual: scoreText(item.text).status,
    score: scoreText(item.text).score,
  }));
  const failed = results.filter((item) => item.actual !== item.expected);
  if (failed.length) {
    throw new Error(`Mojibake checker failed: ${JSON.stringify(failed, null, 2)}`);
  }
  return results;
}
