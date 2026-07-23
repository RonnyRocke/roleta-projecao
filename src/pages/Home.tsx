import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "../components/Header";
import { WheelContainer } from "../components/Wheel";
import { InputPanel, PrizeResultModal, HistoryPanel } from "../components/UI";
import { PRIZES } from "../constants/prizes";
import { launchConfetti } from "../utils/confetti";
import {
  calculateSpinRotation,
  getPrizeIndexFromRotation,
  pickRandomPrizeIndex,
} from "../utils/wheelAnimation";
import type { SpinRecord } from "../types";

interface ConfigPrize {
  id: string;
  label: string;
  color: string;
}

export function Home() {
  const [consultantName, setConsultantName] = useState("");
  const [nameError, setNameError] = useState("");
  const [records, setRecords] = useState<SpinRecord[]>(() => {
    try {
      const saved = localStorage.getItem("prizeHistory");
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((r: any) => ({
          ...r,
          createdAt: new Date(r.createdAt),
        }));
      }
    } catch (error) {
      console.log("Erro ao carregar histórico:", error);
    }
    return [];
  });
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelScale, setWheelScale] = useState(1);
  const [lastResult, setLastResult] = useState<{
    consultantName: string;
    prizeLabel: string;
  } | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [prizesVersion, setPrizesVersion] = useState(0);
  const [customPrizes, setCustomPrizes] = useState<ConfigPrize[]>(() => {
    try {
      const saved = localStorage.getItem("customPrizes");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          PRIZES.length = 0;
          PRIZES.push(...parsed.map((p: ConfigPrize) => ({
            id: p.id,
            label: p.label,
            color: p.color,
            emoji: "",
          })));
          return parsed;
        }
      }
    } catch (error) {
      console.log("Erro ao carregar prêmios:", error);
    }
    return PRIZES.map((p) => ({ id: p.id, label: p.label, color: p.color }));
  });

  const pendingSpinRef = useRef<{ consultantName: string; prizeIndex: number } | null>(null);
  const finalRotationRef = useRef(0);
  const spinningRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const presetColors = [
    "#e74c3c", "#27ae60", "#2ecc71", "#3498db", "#c0392b",
    "#e67e22", "#16a085", "#8e44ad", "#9b59b6", "#a0522d", "#d35400",
    "#1abc9c", "#2980b9", "#f1c40f", "#e84393",
  ];

  useEffect(() => {
    try {
      localStorage.setItem("prizeHistory", JSON.stringify(records));
    } catch (error) {
      console.log("Erro ao salvar histórico:", error);
    }
  }, [records]);

  // Inicializar áudio - ROLETA_GIRANDO.mp3
  useEffect(() => {
    const audio = new Audio("/music/ROLETA_GIRANDO.mp3");
    audio.preload = "auto";
    audio.volume = 0.7;
    audio.loop = true;
    audioRef.current = audio;
    
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, []);

  const toggleMusic = (play: boolean) => {
    if (!audioRef.current) return;
    try {
      if (play) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    } catch {}
  };

  const handlePrizeChange = (index: number, field: keyof ConfigPrize, value: string) => {
    setCustomPrizes((prev) => {
      const newPrizes = [...prev];
      newPrizes[index] = { ...newPrizes[index], [field]: value };
      return newPrizes;
    });
  };

  const addPrize = () => {
    setCustomPrizes((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: "Novo Prêmio",
        color: presetColors[prev.length % presetColors.length],
      },
    ]);
  };

  const removePrize = (index: number) => {
    if (customPrizes.length <= 2) return;
    setCustomPrizes((prev) => prev.filter((_, i) => i !== index));
  };

  const deleteRecord = (id: string) => {
    setRecords((current) => current.filter((r) => r.id !== id));
  };

  const clearAllHistory = () => {
    setRecords([]);
    localStorage.removeItem("prizeHistory");
  };

  const resetPrizesToDefault = () => {
    const defaultPrizes = [
      { id: "vale-cafe", label: "☕ Vale-café", color: "#d35400" },
      { id: "aperto-mao", label: "Apertar a mão do Supervisor", color: "#8e44ad" },
      { id: "caixa-bombom", label: "🎁 Caixa de bombom", color: "#e74c3c" },
      { id: "vale-presente-15", label: "💳 Vale-presente de R$ 15", color: "#27ae60" },
      { id: "na-trave", label: "Na trave", color: "#2ecc71" },
      { id: "vale-presente-30", label: "Vale-presente de R$ 30", color: "#3498db" },
      { id: "nao-foi", label: "Não foi dessa vez", color: "#c0392b" },
      { id: "saida-1h", label: "🕐 Saída 1 hora mais cedo", color: "#e67e22" },
      { id: "gire-novamente", label: "Gire novamente", color: "#16a085" },
      { id: "entrada-1h", label: "⏱️ Entrada 1 hora mais tarde", color: "#2980b9" },
      { id: "mcdonalds", label: "McDonald's", color: "#f1c40f" },
      { id: "quase", label: "Quase conseguiu", color: "#9b59b6" },
      { id: "almoco", label: "Almoço", color: "#a0522d" },
      { id: "sundae", label: "Sundae", color: "#1abc9c" },
      { id: "cookies", label: "Cookies", color: "#e84393" },
    ];
    
    setCustomPrizes(defaultPrizes);
    
    PRIZES.length = 0;
    PRIZES.push(...defaultPrizes.map((p) => ({
      id: p.id,
      label: p.label,
      color: p.color,
      emoji: "",
    })));
    
    localStorage.setItem("customPrizes", JSON.stringify(defaultPrizes));
    
    setPrizesVersion(prev => prev + 1);
    setRotation(0);
  };

  const savePrizes = () => {
    const validPrizes = customPrizes.filter((p) => p.label.trim());
    
    localStorage.setItem("customPrizes", JSON.stringify(validPrizes));
    
    PRIZES.length = 0;
    PRIZES.push(...validPrizes.map((p) => ({
      id: p.id,
      label: p.label,
      color: p.color,
      emoji: "",
    })));
    
    setPrizesVersion(prev => prev + 1);
    setRotation(0);
    setShowConfig(false);
  };

  const handleSpinMotion = async () => {
    if (isSpinning || spinningRef.current) return;

    const trimmedName = consultantName.trim();
    if (!trimmedName) {
      setNameError("Digite o nome do consultor.");
      return;
    }

    const prizeIndex = pickRandomPrizeIndex();
    const nextRotation = calculateSpinRotation(rotation, prizeIndex);

    setNameError("");
    setLastResult(null);
    pendingSpinRef.current = {
      consultantName: trimmedName,
      prizeIndex,
    };
    finalRotationRef.current = nextRotation;

    setIsSpinning(true);
    spinningRef.current = true;
    toggleMusic(true);

    const duration = 4000;
    const startTime = Date.now();
    const maxZoom = 1.25;
    setWheelScale(maxZoom);

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const eased = 1 - Math.pow(1 - progress, 3);
      const currentRotation = rotation + (nextRotation - rotation) * eased;
      setRotation(currentRotation);

      if (progress < 0.15) {
        setWheelScale(maxZoom);
      } else {
        const zoomProgress = (progress - 0.15) / 0.85;
        const zoomEased = 1 - Math.pow(1 - zoomProgress, 2);
        setWheelScale(maxZoom - (maxZoom - 1) * zoomEased);
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setRotation(nextRotation);
        setWheelScale(1);
        toggleMusic(false);
        spinningRef.current = false;
        handleSpinComplete();
      }
    };

    requestAnimationFrame(animate);
  };

  const handleSpinComplete = () => {
    const pending = pendingSpinRef.current;
    if (!pending) return;

    const finalPrizeIndex = getPrizeIndexFromRotation(finalRotationRef.current);
    const prize = PRIZES[finalPrizeIndex];

    setIsSpinning(false);

    const prizeData = {
      consultantName: pending.consultantName,
      prizeLabel: prize.label,
    };

    setLastResult(prizeData);

    setRecords((current) => [
      {
        id: crypto.randomUUID(),
        consultantName: pending.consultantName,
        prize: prize.label,
        prizeEmoji: "",
        createdAt: new Date(),
      },
      ...current,
    ]);

    pendingSpinRef.current = null;
    
    playCelebrationAudio();
    launchConfetti();
  };

  const playCelebrationAudio = () => {
    try {
      const audio1 = new Audio("/music/COMEMORANDO.mp3");
      audio1.volume = 0.8;
      audio1.preload = "auto";
      
      const audio2 = new Audio("/music/CELEBRACAO.mp3");
      audio2.volume = 0.8;
      audio2.preload = "auto";
      
      audio1.play().catch(() => {});
      audio2.play().catch(() => {});
    } catch (error) {
      console.log("❌ Erro ao tocar áudio:", error);
    }
  };

  return (
    <div className="app">
      <div className="background-glow glow-1" />
      <div className="background-glow glow-2" />
      <div className="background-grid" />

      <Header onConfigClick={() => setShowConfig(true)} />

      <main className="main-content">
        <motion.div
          className="premium-layout-vertical"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <InputPanel
            consultantName={consultantName}
            onNameChange={(name) => {
              setConsultantName(name);
              if (nameError) setNameError("");
            }}
            onSubmit={handleSpinMotion}
            error={nameError}
            isSpinning={isSpinning}
          />

          <motion.div style={{ scale: wheelScale }} transition={{ duration: 0.3, ease: "easeOut" }} key={prizesVersion}>
            <WheelContainer
              rotation={rotation}
              isSpinning={isSpinning}
              onSpin={handleSpinMotion}
            />
          </motion.div>

          <HistoryPanel records={records} onDeleteRecord={deleteRecord} onClearAll={clearAllHistory} />
        </motion.div>
      </main>

      <PrizeResultModal
        isOpen={!!lastResult}
        consultantName={lastResult?.consultantName || ""}
        prizeLabel={lastResult?.prizeLabel || ""}
        prizeEmoji=""
        onClose={() => {
          setLastResult(null);
          setConsultantName("");
        }}
      />

      <AnimatePresence>
        {showConfig && (
          <motion.div
            className="modal-overlay config-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowConfig(false)}
          >
            <motion.div
              className="config-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="config-modal-header">
                <h2>⚙️ Personalizar Prêmios</h2>
                <p>Edite os nomes e cores de cada fatia da roleta</p>
                <p className="config-hint">Os prêmios salvos serão salvos automaticamente e persistirão mesmo após atualizar a página</p>
              </div>

              <div className="config-prizes-list">
                {customPrizes.map((prize, index) => (
                  <motion.div
                    key={prize.id}
                    className="config-prize-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <div className="config-prize-number">#{index + 1}</div>
                    <div className="config-prize-fields">
                      <input
                        type="text"
                        className="config-input"
                        value={prize.label}
                        onChange={(e) => handlePrizeChange(index, "label", e.target.value)}
                        placeholder="Nome do prêmio"
                        maxLength={30}
                      />
                      <div className="config-color-row">
                        <input
                          type="color"
                          className="config-color-picker"
                          value={prize.color}
                          onChange={(e) => handlePrizeChange(index, "color", e.target.value)}
                          title="Cor da fatia"
                        />
                        <span className="config-color-label" style={{ background: prize.color }} />
                      </div>
                    </div>
                    <button
                      className="config-remove-btn"
                      onClick={() => removePrize(index)}
                      disabled={customPrizes.length <= 2}
                      title="Remover prêmio"
                    >
                      ✕
                    </button>
                  </motion.div>
                ))}
              </div>

              <div className="config-actions">
                <button className="config-add-btn" onClick={addPrize}>
                  + Adicionar Prêmio
                </button>
                <button className="config-reset-btn" onClick={resetPrizesToDefault}>
                  🔄 Restaurar Padrão
                </button>
                <div className="config-main-actions">
                  <button className="config-cancel-btn" onClick={() => setShowConfig(false)}>
                    Cancelar
                  </button>
                  <button className="config-save-btn" onClick={savePrizes}>
                    💾 Salvar e Fechar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
