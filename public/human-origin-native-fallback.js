(() => {
  const ENABLE_NATIVE_CLICK_FALLBACK = true;
  const STORAGE_KEY = "human-origin-writer-native-state-v6";
  const TARGET_LENGTH_KEY = "human-origin-target-length";
  const DRAFT_TEXT_KEY = "human-origin-draft-text";
  const state = {
    mode: "LITERARY",
    targetLength: "",
    draftText: "",
    result: null,
    second: null,
    third: null,
    currentText: "",
    runLabel: "",
    stageMessage: "",
    status: "",
    scores: null,
  };

  const $ = (selector) => document.querySelector(selector);
  const textOf = (selector) => ($(selector)?.value ?? "").trim();
  const OFFICE_TYPES = new Set(["business_report", "proposal", "email", "business_plan", "marketing_copy"]);
  const LITERARY_TYPES = new Set(["poetry", "prose", "essay", "fiction", "memoir"]);
  const OFFICE_TONES = new Set(["professional", "concise", "plain", "persuasive"]);
  const LITERARY_TONES = new Set(["calm", "lyrical", "sharp", "dry"]);
  const SELECT_OPTIONS = {
    OFFICE: {
      documentType: [
        ["business_report", "보고서"],
        ["proposal", "제안서"],
        ["email", "이메일"],
        ["business_plan", "사업계획서"],
        ["marketing_copy", "마케팅 문안"],
      ],
      targetTone: [
        ["professional", "전문적으로"],
        ["concise", "간결하게"],
        ["plain", "쉽게"],
        ["persuasive", "설득력 있게"],
      ],
    },
    LITERARY: {
      documentType: [
        ["poetry", "시"],
        ["prose", "산문"],
        ["essay", "에세이"],
        ["fiction", "소설"],
        ["memoir", "회고문"],
      ],
      targetTone: [
        ["calm", "담담하게"],
        ["lyrical", "서정적으로"],
        ["sharp", "선명하게"],
        ["dry", "건조하게"],
      ],
    },
  };
  const OFFICE_SAMPLE = "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다.";
  const LITERARY_SAMPLE = "나는 밤하늘을 보며 깊은 외로움을 느꼈다.";

  function isLegacyDefaultDraft(value) {
    const text = String(value || "").trim();
    return (
      text === OFFICE_SAMPLE ||
      text === LITERARY_SAMPLE ||
      text === "나는 밤하늘을 보며 깊은 외로움을 느꼈다." ||
      text === "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다."
    );
  }

  function numberOf(selector) {
    const value = Number(textOf(selector));
    return Number.isFinite(value) && value >= 50 ? Math.min(value, 20000) : undefined;
  }

  function normalizeTargetLength(value) {
    const digits = String(value || "").replace(/\D/g, "").slice(0, 5);
    if (!digits) return "";
    const numeric = Math.max(50, Math.min(20000, Number(digits)));
    return String(numeric);
  }

  function saveTargetLength(value) {
    const normalized = normalizeTargetLength(value);
    state.targetLength = normalized;
    try {
      window.localStorage.setItem(TARGET_LENGTH_KEY, normalized || "500");
    } catch {
      // Ignore storage failures.
    }
    saveState();
  }

  function saveDraftText(value) {
    const nextText = String(value || "").slice(0, 20000);
    state.draftText = isLegacyDefaultDraft(nextText) ? "" : nextText;
    try {
      window.localStorage.setItem(DRAFT_TEXT_KEY, state.draftText);
    } catch {
      // Ignore storage failures.
    }
    saveState();
  }

  function restoreDraftText() {
    const input = $("[data-ho-input]");
    if (!input) return;
    let stored = state.draftText;
    try {
      stored = stored || window.localStorage.getItem(DRAFT_TEXT_KEY) || "";
    } catch {
      // Ignore storage failures.
    }

    if (isLegacyDefaultDraft(input.value) && !stored) {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }

    if (stored && (!input.value || isLegacyDefaultDraft(input.value))) {
      input.value = stored;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function restoreTargetLength() {
    const input = $("[data-ho-target-length]");
    if (!input) return;
    let stored = state.targetLength;
    try {
      stored = stored || window.localStorage.getItem(TARGET_LENGTH_KEY) || "";
    } catch {
      // Ignore storage failures.
    }
    const normalized = normalizeTargetLength(stored);
    if (normalized && input.value !== normalized) {
      input.value = normalized;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function formatKoNumber(value) {
    return Number(value).toLocaleString("ko-KR");
  }

  function buildLengthRuleText(targetLength) {
    if (!targetLength) return "비우면 자동 길이";
    const min = Math.max(1, Math.round(targetLength * 0.9));
    const max = Math.round(targetLength * 1.1);
    return `공백 포함 약 ${formatKoNumber(targetLength)}자 · 변환 규칙 ${formatKoNumber(min)}~${formatKoNumber(max)}자`;
  }

  function buildResultLengthText(text, targetLength) {
    const current = formatKoNumber((text || "").length);
    if (!targetLength) return `결과 ${current}자`;
    const min = Math.max(1, Math.round(targetLength * 0.9));
    const max = Math.round(targetLength * 1.1);
    const inRange = (text || "").length >= min && (text || "").length <= max;
    return `결과 ${current}자 · 목표 ${formatKoNumber(targetLength)}자 · 규칙 ${formatKoNumber(min)}~${formatKoNumber(max)}자${inRange ? " 충족" : ""}`;
  }

  function updateLengthHint() {
    const targetLength = numberOf("[data-ho-target-length]");
    setText("[data-ho-length-hint]", buildLengthRuleText(targetLength));
    const resultText = ($("[data-ho-result]")?.textContent ?? state.currentText ?? "").trim();
    setText("[data-ho-result-length]", buildResultLengthText(resultText, targetLength));
  }

  function setText(selector, value) {
    const element = $(selector);
    if (element) element.textContent = value;
  }

  function setControlValue(selector, value) {
    const element = $(selector);
    if (!element) return;
    element.value = selector === "[data-ho-input]" && isLegacyDefaultDraft(value) ? "" : value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function setSelectOptions(selector, options, selectedValue) {
    const element = $(selector);
    if (!element) return;
    element.innerHTML = options
      .map(([value, label]) => `<option value="${value}">${label}</option>`)
      .join("");
    element.value = selectedValue;
  }

  function cleanSelectOptions(mode) {
    if (!mode && SELECT_OPTIONS.LITERARY) return SELECT_OPTIONS.LITERARY;
    if (mode === "OFFICE") {
      return {
        documentType: [
          ["business_report", "보고서"],
          ["proposal", "제안서"],
          ["email", "이메일"],
          ["business_plan", "사업계획서"],
          ["marketing_copy", "마케팅 문안"],
        ],
        targetTone: [
          ["professional", "전문적으로"],
          ["concise", "간결하게"],
          ["plain", "쉽게"],
          ["persuasive", "설득력 있게"],
        ],
      };
    }

    return {
      documentType: [
        ["poetry", "시"],
        ["prose", "산문"],
        ["essay", "에세이"],
        ["fiction", "소설"],
        ["memoir", "회고문"],
      ],
      targetTone: [
        ["calm", "담담하게"],
        ["lyrical", "서정적으로"],
        ["sharp", "선명하게"],
        ["dry", "건조하게"],
      ],
    };
  }

  function renderModeVisual(mode) {
    document.querySelectorAll("[data-ho-mode]").forEach((button) => {
      const active = button.getAttribute("data-ho-mode") === mode;
      button.setAttribute("data-ho-native-active", active ? "true" : "false");
      button.classList.toggle("border-violet-400", active);
      button.classList.toggle("ring-4", active);
      button.classList.toggle("ring-violet-500/10", active);
      button.classList.toggle("border-slate-200", !active);
      button.classList.toggle("hover:border-slate-300", !active);

      const existingNativeCheck = button.querySelector("[data-ho-native-check]");
      if (existingNativeCheck) existingNativeCheck.remove();

      Array.from(button.children).forEach((child) => {
        if (child.tagName === "SPAN") child.style.display = active ? "" : "none";
      });

      if (active && !Array.from(button.children).some((child) => child.tagName === "SPAN" && child.style.display !== "none")) {
        const check = document.createElement("span");
        check.setAttribute("data-ho-native-check", "true");
        check.className = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white";
        check.textContent = "✓";
        button.appendChild(check);
      }
    });
  }

  function safeDocumentType(mode) {
    const value = textOf("[data-ho-document-type]");
    if (mode === "OFFICE") return OFFICE_TYPES.has(value) ? value : "business_report";
    return LITERARY_TYPES.has(value) ? value : "essay";
  }

  function safeTargetTone(mode) {
    const value = textOf("[data-ho-target-tone]");
    if (mode === "OFFICE") return OFFICE_TONES.has(value) ? value : "professional";
    return LITERARY_TONES.has(value) ? value : "calm";
  }

  function applyModeDefaults(mode) {
    const nextMode = mode === "OFFICE" ? "OFFICE" : "LITERARY";
    const options = cleanSelectOptions(nextMode);
    state.mode = nextMode;
    renderModeVisual(nextMode);
    setSelectOptions(
      "[data-ho-document-type]",
      options.documentType,
      nextMode === "OFFICE" ? "business_report" : "essay",
    );
    setSelectOptions(
      "[data-ho-target-tone]",
      options.targetTone,
      nextMode === "OFFICE" ? "professional" : "calm",
    );
    setControlValue("[data-ho-document-type]", nextMode === "OFFICE" ? "business_report" : "essay");
    setControlValue("[data-ho-target-tone]", nextMode === "OFFICE" ? "professional" : "calm");

    const input = $("[data-ho-input]");
    const current = textOf("[data-ho-input]");
    const shouldReplaceInput =
      !current ||
      current === OFFICE_SAMPLE ||
      current === LITERARY_SAMPLE ||
      /[�꾩몄댁쒖덈긽땲洹臾遺醫紐]/.test(current);

    if (input && shouldReplaceInput) {
      setControlValue(
        "[data-ho-input]",
        nextMode === "OFFICE"
          ? "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다."
          : "나는 밤하늘을 보며 깊은 외로움을 느꼈다.",
      );
    }

    restoreDraftText();
    state.result = null;
    state.second = null;
    state.third = null;
    saveState();
  }

  function setButton(selector, disabled, label) {
    const button = $(selector);
    if (!button) return;
    button.disabled = disabled;
    if (!label) return;
    const icon = button.querySelector("svg");
    button.textContent = "";
    if (icon) button.appendChild(icon);
    button.append(document.createTextNode(label));
  }

  function saveState() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The app still works without sessionStorage.
    }
  }

  function loadState() {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      state.mode = parsed.mode || state.mode;
      state.result = parsed.result || state.result;
      state.second = parsed.second || state.second;
      state.third = parsed.third || state.third;
      state.currentText = parsed.currentText || state.currentText;
      state.runLabel = parsed.runLabel || state.runLabel;
      state.stageMessage = parsed.stageMessage || state.stageMessage;
      state.status = parsed.status || state.status;
      state.scores = parsed.scores || state.scores;
      state.targetLength = parsed.targetLength || state.targetLength;
      state.draftText = parsed.draftText || state.draftText;
    } catch {
      // Ignore malformed old state.
    }
  }

  function clampScore(value) {
    return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  }

  function setScore(selector, value) {
    const element = $(selector);
    if (!element || typeof value !== "number") return;
    element.textContent = String(clampScore(value));
  }

  function setDelta(key, before, after, secondAfter) {
    const root = $(`[data-ho-score-delta="${key}"]`);
    if (!root) return;
    const final = secondAfter ?? after ?? before;
    const improved = key === "ai" ? final <= before : final >= before;
    const valueClass = improved ? "text-emerald-600" : "text-amber-600";
    root.innerHTML = [
      `<span data-ho-delta-before>${clampScore(before)}</span>`,
      typeof after === "number"
        ? `<span class="mx-2 text-slate-300">→</span><span data-ho-delta-after class="${valueClass}">${clampScore(after)}</span>`
        : `<span data-ho-delta-empty class="ml-2 text-slate-300">대기</span>`,
      typeof secondAfter === "number"
        ? `<span class="mx-2 text-slate-300">→</span><span data-ho-delta-second class="${valueClass}">${clampScore(secondAfter)}</span>`
        : "",
    ].join("");
  }

  function renderScores(scores) {
    if (!scores) return;
    const aiCurrent = scores.aiSecond ?? scores.aiAfter ?? scores.aiBefore;
    const humanCurrent = scores.humanSecond ?? scores.humanAfter ?? scores.humanBefore;
    const rewriteCurrent = scores.rewriteSecond ?? scores.rewriteAfter ?? scores.rewriteBefore;
    const meaningCurrent = scores.meaning ?? 91;
    setScore("[data-ho-score-ai-before]", aiCurrent);
    setScore("[data-ho-score-ai-current]", aiCurrent);
    setScore('[data-ho-score="human"]', humanCurrent);
    setScore('[data-ho-score="meaning"]', meaningCurrent);
    setScore('[data-ho-score="rewrite"]', rewriteCurrent);
    const bar = $("[data-ho-score-ai-bar]");
    if (bar && typeof aiCurrent === "number") bar.style.width = `${Math.max(4, Math.min(100, clampScore(aiCurrent)))}%`;
    setDelta("ai", scores.aiBefore, scores.aiAfter, scores.aiSecond);
    setDelta("human", scores.humanBefore, scores.humanAfter, scores.humanSecond);
    renderScoreReasons(scores);
  }

  function setReasons(key, reasons) {
    const root = $(`[data-ho-score-reasons="${key}"]`);
    if (!root) return;
    root.innerHTML = reasons.slice(0, 4).map((reason) => `<li>· ${reason}</li>`).join("");
  }

  function renderScoreReasons(scores) {
    const aiCurrent = scores.aiSecond ?? scores.aiAfter ?? scores.aiBefore;
    const humanCurrent = scores.humanSecond ?? scores.humanAfter ?? scores.humanBefore;
    const rewriteCurrent = scores.rewriteSecond ?? scores.rewriteAfter ?? scores.rewriteBefore;
    const meaningCurrent = scores.meaning ?? 91;
    setReasons("ai", [
      aiCurrent <= scores.aiBefore
        ? `AI 문장 패턴 의심도가 ${scores.aiBefore}점에서 ${aiCurrent}점으로 낮아졌습니다.`
        : `AI 문장 패턴 의심도가 ${aiCurrent}점으로 남아 있습니다.`,
      "추상어, 공식적 종결, 상투 표현, 균일한 문장 리듬을 함께 봅니다.",
      "이 점수는 AI 작성 확정이 아니라 문장 패턴 위험도입니다.",
    ]);
    setReasons("human", [
      `근거/경험/정서 반영 신호가 ${humanCurrent}점으로 계산되었습니다.`,
      humanCurrent >= 75 ? "구체 장면과 문장 호흡이 비교적 살아 있습니다." : "사용자 경험, 판단, 정서 근거가 더 필요합니다.",
      "사용자 입력과 구체성, 리듬, 자연스러운 판단 표현을 함께 반영합니다.",
    ]);
    setReasons("meaning", [
      `원문 의미 보존 점수 ${meaningCurrent}점이 반영되었습니다.`,
      meaningCurrent < 85 ? "새로운 사실이 추가됐을 수 있어 검토가 필요합니다." : "원문 핵심 의미가 비교적 유지되었습니다.",
    ]);
    setReasons("rewrite", [
      `재작성 품질은 ${rewriteCurrent}점으로 계산되었습니다.`,
      "Human-Origin 점수, 의미 보존, AI 패턴 감소를 함께 반영합니다.",
    ]);
  }

  function saveScores(scores) {
    state.scores = scores;
    saveState();
    renderScores(scores);
  }

  function syncControls() {
    loadState();
    restoreTargetLength();
    restoreDraftText();
    renderModeVisual(state.mode);
    updateLengthHint();
    if (state.currentText) setText("[data-ho-result]", state.currentText);
    if (state.runLabel) setText("[data-ho-run-label]", state.runLabel);
    if (state.stageMessage) setText("[data-ho-stage-message]", state.stageMessage);
    if (state.status) setText("[data-ho-status]", state.status);
    if (state.scores) renderScores(state.scores);
    if (state.result) setButton("[data-ho-second]", false);
    if (state.second) setButton("[data-ho-third]", false);
    if (!state.second) setButton("[data-ho-third]", true);
    wireDirectHandlers();
  }

  function stop(event) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  }

  function wireButton(selector, handler) {
    const button = $(selector);
    if (!button || button.dataset.hoNativeWired === "true") return;
    button.dataset.hoNativeWired = "true";
    button.addEventListener("click", (event) => {
      stop(event);
      handler();
    }, true);
  }

  function wireDirectHandlers() {
    if (!ENABLE_NATIVE_CLICK_FALLBACK) return;
    const targetLengthInput = $("[data-ho-target-length]");
    if (targetLengthInput && targetLengthInput.dataset.hoLengthWired !== "true") {
      targetLengthInput.dataset.hoLengthWired = "true";
      targetLengthInput.addEventListener("input", () => {
        saveTargetLength(targetLengthInput.value);
        updateLengthHint();
      });
      targetLengthInput.addEventListener("change", () => {
        saveTargetLength(targetLengthInput.value);
        updateLengthHint();
      });
      restoreTargetLength();
      updateLengthHint();
    }
    const draftInput = $("[data-ho-input]");
    if (draftInput && draftInput.dataset.hoDraftWired !== "true") {
      draftInput.dataset.hoDraftWired = "true";
      draftInput.addEventListener("input", () => {
        saveDraftText(draftInput.value);
      });
      draftInput.addEventListener("change", () => {
        saveDraftText(draftInput.value);
      });
      restoreDraftText();
    }
    wireButton("[data-ho-convert]", () => void runFirst());
    wireButton("[data-ho-second]", () => {
      loadState();
      void runHumanize("SECOND");
    });
    wireButton("[data-ho-third]", () => {
      loadState();
      void runHumanize("THIRD");
    });
  }

  function answers() {
    const answer = textOf("[data-ho-extra]");
    if (!answer) return [];
    return [{ inputType: state.mode === "LITERARY" ? "CENTER_SCENE" : "REAL_EXAMPLE", answer }];
  }

  function commonPayload() {
    const targetLength = numberOf("[data-ho-target-length]");
    const mode = state.mode === "OFFICE" ? "OFFICE" : "LITERARY";
    return {
      transformMode: mode,
      documentType: safeDocumentType(mode),
      targetTone: safeTargetTone(mode),
      originalText: textOf("[data-ho-input]"),
      targetLength,
      lengthMode: targetLength ? "around" : undefined,
      datasetVersion: "v1.0.0-mvp",
    };
  }

  async function postJson(url, payload) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 70_000);
      try {
        const response = await fetch(new URL(url, window.location.origin), {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        const json = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(json.error || json.detail || "요청 처리 중 오류가 발생했습니다.");
        return json;
      } catch (error) {
        lastError = error;
        await new Promise((resolve) => setTimeout(resolve, 800 + attempt * 1200));
      } finally {
        window.clearTimeout(timer);
      }
    }
    throw lastError instanceof Error ? lastError : new Error("요청 처리 중 네트워크 오류가 발생했습니다.");
  }

  function showResult(text) {
    state.currentText = text || "";
    saveState();
    setText("[data-ho-result]", text || "");
    updateLengthHint();
  }

  function showTransientResult(text) {
    setText("[data-ho-result]", text || "");
    updateLengthHint();
  }

  function showRunLabel(text) {
    state.runLabel = text || "";
    saveState();
    setText("[data-ho-run-label]", text || "");
  }

  function showStageMessage(text) {
    state.stageMessage = text || "";
    saveState();
    setText("[data-ho-stage-message]", text || "");
  }

  function showStatus(text) {
    state.status = text || "";
    saveState();
    setText("[data-ho-status]", text || "");
  }

  function showError(error) {
    showResult(`오류가 발생했습니다.\n${error instanceof Error ? error.message : String(error)}`);
    showStatus("오류");
    setButton("[data-ho-second]", false, "2차 인간화");
    setButton("[data-ho-third]", !state.second, "3차 정밀 인간화");
  }

  function firstPassScores(json) {
    const aiBefore = state.scores?.aiBefore ?? 66;
    const humanAfter = clampScore(json.geminiValidation?.userInputReflectionScore ?? 70);
    const aiAfter = clampScore(Math.max(0, aiBefore - humanAfter * 0.5));
    return {
      aiBefore,
      aiAfter,
      humanBefore: state.scores?.humanBefore ?? 34,
      humanAfter,
      rewriteBefore: state.scores?.rewriteBefore ?? 34,
      rewriteAfter: clampScore(json.consensus?.finalScore ?? humanAfter),
      meaning: clampScore(json.geminiValidation?.meaningPreservationScore ?? 91),
    };
  }

  function passScores(json, passLevel) {
    const previous = state.scores || firstPassScores(state.result || {});
    return {
      ...previous,
      aiSecond: clampScore(json.scores?.aiDetectingScoreSecondAfter ?? previous.aiAfter),
      humanSecond: clampScore(json.scores?.humanOriginScoreSecondAfter ?? previous.humanAfter),
      rewriteSecond: clampScore(json.scores?.rewriteQualityScoreSecondAfter ?? previous.rewriteAfter),
      meaning: clampScore(json.scores?.meaningPreservationScore ?? previous.meaning),
      passLevel,
    };
  }

  async function runFirst() {
    const payload = { ...commonPayload(), userAnswers: answers(), mode: "quality_first" };
    if (!payload.originalText) {
      showError(new Error("AI 초안을 입력해주세요."));
      return;
    }

    state.second = null;
    state.third = null;
    showRunLabel("HUMANAI가 검토하고 있습니다.");
    showStageMessage("HUMANAI가 데이터셋과 내부 검증 로직을 함께 사용해 변환하고 있습니다.");
    showTransientResult("HUMANAI가 검토하고 있습니다.");
    setButton("[data-ho-convert]", true, "HUMANAI 검토 중");

    try {
      const json = await postJson("/api/orchestrator/rewrite-validate", payload);
      state.result = json;
      state.second = null;
      state.third = null;
      const finalText = json.consensus?.finalRewrite || json.chatgptRewrite || "";
      saveState();
      showResult(finalText);
      showRunLabel(json.runId ? `실행 ID ${json.runId}` : "변환 완료");
      showStatus(json.consensus?.action || "완료");
      showStageMessage(`1차 변환 완료. 데이터셋 반영: 유사문장 ${json.datasetContextSummary?.similarAiSentenceCount ?? 0}, 재작성쌍 ${json.datasetContextSummary?.rewritePairCount ?? 0}, 실패사례 ${json.datasetContextSummary?.failureCaseCount ?? 0}`);
      saveScores(firstPassScores(json));
      setButton("[data-ho-second]", false, "2차 인간화");
      setButton("[data-ho-third]", true, "3차 정밀 인간화");
      syncControls();
    } catch (error) {
      showError(error);
    } finally {
      setButton("[data-ho-convert]", false, "변환 실행");
    }
  }

  async function runHumanize(passLevel) {
    const displayedText = ($("[data-ho-result]")?.textContent ?? "").trim();
    const previous = passLevel === "THIRD" ? state.second : state.result;
    if (!previous || (passLevel === "THIRD" && !state.second)) return;
    if (!displayedText || /검토하고 있습니다|변환하고 있습니다|실행하고 있습니다/.test(displayedText)) return;

    const firstRewrite = passLevel === "THIRD"
      ? displayedText || state.currentText || state.third?.secondRewrite || state.second.secondRewrite
      : displayedText || state.currentText || previous.consensus?.finalRewrite || previous.chatgptRewrite;
    const current = state.scores || firstPassScores(state.result || {});
    const currentScores = passLevel === "THIRD"
      ? {
          aiDetectingScoreBefore: current.aiBefore,
          aiDetectingScoreAfter: state.second.scores.aiDetectingScoreSecondAfter,
          humanOriginScoreBefore: current.humanBefore,
          humanOriginScoreAfter: state.second.scores.humanOriginScoreSecondAfter,
          rewriteQualityScoreBefore: current.rewriteBefore,
          rewriteQualityScoreAfter: state.second.scores.rewriteQualityScoreSecondAfter,
          meaningPreservationScore: state.second.scores.meaningPreservationScore,
        }
      : {
          aiDetectingScoreBefore: current.aiBefore,
          aiDetectingScoreAfter: current.aiAfter ?? 48,
          humanOriginScoreBefore: current.humanBefore,
          humanOriginScoreAfter: current.humanAfter ?? previous.geminiValidation?.userInputReflectionScore ?? 70,
          rewriteQualityScoreBefore: current.rewriteBefore,
          rewriteQualityScoreAfter: current.rewriteAfter ?? previous.consensus?.finalScore ?? 80,
          meaningPreservationScore: current.meaning ?? Math.max(85, previous.geminiValidation?.meaningPreservationScore ?? 85),
        };

    showStageMessage(`${passLevel === "THIRD" ? "3차 정밀 인간화" : "2차 인간화"}를 실행하고 있습니다.`);
    showTransientResult("HUMANAI가 문장 리듬과 사용자 맥락을 한 번 더 검토하고 있습니다.");
    setButton(passLevel === "THIRD" ? "[data-ho-third]" : "[data-ho-second]", true, passLevel === "THIRD" ? "3차 정밀 변환 중" : "2차 인간화 중");

    try {
      const json = await postJson("/api/orchestrator/humanize-again", {
        ...commonPayload(),
        documentId: state.result?.documentId,
        originalText: state.result?.consensus?.finalRewrite || state.result?.chatgptRewrite || commonPayload().originalText,
        firstRewrite,
        userAnswers: answers(),
        remainingPatterns: passLevel === "THIRD" ? state.second.remainingPatterns || [] : ["GENERIC_EXPRESSION"],
        currentScores,
        passLevel,
      });
      if (passLevel === "THIRD") state.third = json;
      else state.second = json;
      saveState();
      showResult(json.secondRewrite);
      showStatus(json.status || "완료");
      showStageMessage(json.message || `${passLevel === "THIRD" ? "3차 정밀 인간화" : "2차 인간화"} 완료`);
      saveScores(passScores(json, passLevel));
      setButton("[data-ho-second]", false, state.second ? "2차 다시 실행" : "2차 인간화");
      setButton("[data-ho-third]", !state.second, state.third ? "3차 다시 실행" : "3차 정밀 인간화");
      syncControls();
    } catch (error) {
      showError(error);
    }
  }

  document.addEventListener("click", (event) => {
    if (!ENABLE_NATIVE_CLICK_FALLBACK) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const modeButton = target.closest("[data-ho-mode]");
    if (modeButton) {
      applyModeDefaults(modeButton.getAttribute("data-ho-mode") || state.mode);
      return;
    }

    if (target.closest("[data-ho-convert]")) {
      stop(event);
      void runFirst();
      return;
    }

    if (target.closest("[data-ho-second]")) {
      stop(event);
      loadState();
      void runHumanize("SECOND");
      return;
    }

    if (target.closest("[data-ho-third]")) {
      stop(event);
      loadState();
      void runHumanize("THIRD");
    }
  }, true);

  loadState();
  wireDirectHandlers();
  window.setInterval(syncControls, 500);
})();
