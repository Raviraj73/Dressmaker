import React, { useState, useRef, useEffect } from "react";
import { Camera, RefreshCw, ZoomIn, Sliders, Layers, Sparkles, User, ShieldCheck, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Minimize2, Maximize2, Upload, GitBranch, Cpu, Activity, Binary } from "lucide-react";
import { Measurements, DesignDetails } from "../types";

interface VirtualTryOnProps {
  savedMeasurements: Measurements | null;
  savedDesign: DesignDetails | null;
}

const TRY_ON_GARMENTS = [
  {
    id: "garm-1",
    name: "Imperial Gilded Sherwani Jacket",
    category: "Indian Traditional",
    description: "Premium gold thread stitching over deep royal navy velvet cloth.",
    overlayBg: "https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=400&q=80"
  },
  {
    id: "garm-2",
    name: "Savile Row Double-Breasted Suit",
    category: "Men's Formalwear",
    description: "High-grade charcoal wool with comfortable silk lining drape.",
    overlayBg: "https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=400&q=80"
  },
  {
    id: "garm-3",
    name: "Mulberry Silk Wedding Gown",
    category: "Bridal Evening Gown",
    description: "Elegant champagne gold satin cloth with soft waist contour overlaps.",
    overlayBg: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&q=80"
  },
  {
    id: "garm-4",
    name: "Golden-Border Emerald Lehenga",
    category: "Women's Designer Festive",
    description: "Traditional high waist embroidery skirt with classic Rajasthan flare folds.",
    overlayBg: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80"
  }
];

const AVATARS = [
  { id: "model-male", name: "Anand (Male Model Avatar)", gender: "male", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=350&q=80" },
  { id: "model-female", name: "Meera (Female Model Avatar)", gender: "female", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=350&q=80" }
];

const PIPELINES = [
  {
    id: "viton-hd",
    name: "VITON-HD (Parsing-Guided Warp)",
    tag: "CP-VTON Baseline",
    accuracy: "84.5% LPIPS",
    latency: "2.4s",
    primaryColor: "text-amber-400 bg-amber-400/10 border-amber-500/20",
    accentColor: "border-amber-500/30 text-amber-500 font-bold",
    accentRaw: "#f59e0b",
    description: "Multi-stage pipeline utilizing convolutional architectures. Computes structural mask, warps cloth with a Geometric Thin-Plate Spline (TPS) transformation matrix, and uses U2-Net for segmentation.",
    steps: [
      {
        name: "Cloth Mask Extraction",
        model: "ResNet101 Model",
        desc: "Extracts an isolated binary shape mask of the flat garment to estimate contours.",
        visualType: "mask"
      },
      {
        name: "Pose Joint Capture",
        model: "OpenPose SDK 2.0",
        desc: "Computes 18 keypoint skeletal vertices from user model to estimate body orientation.",
        visualType: "pose"
      },
      {
        name: "Body Segment-Mapping",
        model: "U2-Net Backbone",
        desc: "Classifies distinct body regions, distinguishing hands, neck, hair, and waist interfaces.",
        visualType: "segment"
      },
      {
        name: "TPS Coordinate Grid",
        model: "TPS Alignment Core",
        desc: "Resolves flat cloth warp flow calculations to match user's custom joint boundaries.",
        visualType: "keypoints"
      }
    ]
  },
  {
    id: "ladi-vton",
    name: "LaDI-VTON (Latent Diffusion Try-On)",
    tag: "Latent Diffusion SOTA",
    accuracy: "91.8% LPIPS",
    latency: "4.8s",
    primaryColor: "text-indigo-400 bg-indigo-400/10 border-indigo-500/20",
    accentColor: "border-indigo-505 text-indigo-400 font-bold",
    accentRaw: "#6366f1",
    description: "Translates try-on into a generative diffusion flow. Encodes clothing with a CLIP Vision encoder and conditions a generative UNet model with structural ControlNet vectors inside deep latent channels.",
    steps: [
      {
        name: "Garment CLIP Encoding",
        model: "CLIP-ViT-H Model",
        desc: "Extracts high-dimensional aesthetic and style embeddings of the textile.",
        visualType: "clip"
      },
      {
        name: "Pose Guided Matrix",
        model: "ControlNet-Pose 2.1",
        desc: "Initializes spatial cross-attention maps constraint using fluorescent skeleton landmarks.",
        visualType: "pose"
      },
      {
        name: "Denoising UNet Iteration",
        model: "Latent-UNet Core",
        desc: "Generatively injects textile features into the user portrait over 30 forward steps.",
        visualType: "diffusion"
      },
      {
        name: "Latent VAE Decoding",
        model: "VAE Decoder 1.5",
        desc: "Decodes the latent try-on image vectors back into standard high-contrast pixels.",
        visualType: "vae"
      }
    ]
  },
  {
    id: "idm-vton",
    name: "IDM-VTON (Improving Diffusion Models)",
    tag: "SOTA Dual-Attentive",
    accuracy: "96.2% LPIPS",
    latency: "6.9s",
    primaryColor: "text-emerald-400 bg-emerald-400/10 border-emerald-500/20",
    accentColor: "border-emerald-500/30 text-emerald-400 font-bold",
    accentRaw: "#10b981",
    description: "The gold standard of virtual fitting. Features parallel spatial-attention cross-connections (Garment-UNet + TryOn-UNet) to fully retain delicate fabrics, heavy knit textures, creases, logos, and intricate embroidery.",
    steps: [
      {
        name: "IP-Adapter Detail Capture",
        model: "IP-Adapter Texture",
        desc: "Locks high-fidelity textile detail maps (creases, stitches, buttons) dynamically.",
        visualType: "texture"
      },
      {
        name: "Dual-Attention Query",
        model: "Dual-UNet Attn SDK",
        desc: "Feeds query and key-values bidirectionally between garment and target portraits.",
        visualType: "dual-attn"
      },
      {
        name: "Progressive Denoising",
        model: "Stable Diffusion XL",
        desc: "Executes 50 precise solver steps to seamlessly render soft fabric drop shadowing.",
        visualType: "denoise"
      },
      {
        name: "Self-Occlusion Recovery",
        model: "DensePose-Matte",
        desc: "Applies high-resolution alpha blending to preserve crossed hands/arms in front of fabric.",
        visualType: "occl"
      }
    ]
  },
  {
    id: "gp-vton",
    name: "GP-VTON (Geometric-Preserving Warp)",
    tag: "High Velocity Flow",
    accuracy: "87.1% LPIPS",
    latency: "1.1s",
    primaryColor: "text-amber-500 col bg-amber-500/10 border-amber-600/20",
    accentColor: "border-amber-600/30 text-amber-500 font-bold",
    accentRaw: "#f59e0b",
    description: "Designed for web-scale real-time fitting mirror. Combines a Geometric Warp Network with local flow field correction tables to resolve arm-overlap occlusions at blisteringly fast frame rates.",
    steps: [
      {
        name: "Dense Body Mapping",
        model: "DensePose U-Net",
        desc: "Maps 2D pixel layouts into 3D continuous surface coordinates on the human body.",
        visualType: "densepose"
      },
      {
        name: "Geometric Warp Engine",
        model: "GWN Core Vector",
        desc: "Performs instant thin-plate adjustments to stitch dress contours onto target coordinates.",
        visualType: "gwn"
      },
      {
        name: "Local Flow Adaptation",
        model: "FlowNet 2.0 Edge",
        desc: "Detects and adjusts pixel bleed at sleeve boundaries and underarm seams.",
        visualType: "flow"
      },
      {
        name: "Alpha-Composition Merge",
        model: "Matting-V3 Shaders",
        desc: "Synthesizes translucent edges and natural shadow falls around the shoulders.",
        visualType: "alpha"
      }
    ]
  }
];

export default function VirtualTryOn({ savedMeasurements, savedDesign }: VirtualTryOnProps) {
  const [selectedGarmentId, setSelectedGarmentId] = useState<string>("garm-1");
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>("model-male");
  const [isWebcamActive, setIsWebcamActive] = useState<boolean>(false);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>("viton-hd");
  
  const pipeline = PIPELINES.find(p => p.id === selectedPipelineId) || PIPELINES[0];

  // Custom photo upload state
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Interactive Position & Scale coordinates for custom fit
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: -20 });
  const [scale, setScale] = useState<number>(1.0);
  const [rotation, setRotation] = useState<number>(0);
  const [garmentOpacity, setGarmentOpacity] = useState<number>(90);

  // Custom try-on perspective switch
  const [tryOnTab, setTryOnTab] = useState<"mirror" | "pipeline">("mirror");

  // Drag states
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const positionStart = useRef({ x: 0, y: -20 });

  const activeWebcamStream = useRef<HTMLVideoElement>(null);

  // File loading handers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCustomAvatarUrl(reader.result);
          setIsWebcamActive(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setCustomAvatarUrl(reader.result);
          setIsWebcamActive(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearCustomAvatar = () => {
    setCustomAvatarUrl(null);
  };

  const toggleWebcamStream = async () => {
    if (isWebcamActive) {
      if (activeWebcamStream.current?.srcObject) {
         const stream = activeWebcamStream.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
      setIsWebcamActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setIsWebcamActive(true);
        setTimeout(() => {
          if (activeWebcamStream.current) {
            activeWebcamStream.current.srcObject = stream;
          }
        }, 300);
      } catch (err) {
        console.warn("Could not access camera. Showing our elegant default model avatar instead!");
      }
    }
  };

  // Drag event handlers
  const handleStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
    dragStart.current = { x: clientX, y: clientY };
    positionStart.current = { ...position };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging) return;
    const deltaX = clientX - dragStart.current.x;
    const deltaY = clientY - dragStart.current.y;
    setPosition({
      x: (positionStart.current.x + deltaX) as any,
      y: (positionStart.current.y + deltaY) as any
    });
  };

  const handleEnd = () => {
    setIsDragging(false);
  };

  const activeGarment = TRY_ON_GARMENTS.find(g => g.id === selectedGarmentId) || TRY_ON_GARMENTS[0];
  const activeAvatar = AVATARS.find(a => a.id === selectedAvatarId) || AVATARS[0];

  return (
    <div id="virtual-try-on" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Visual Live View Panel */}
      <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden relative shadow-2xl flex flex-col items-stretch justify-start min-h-[520px] p-5 select-none animate-fade-in">
        
        {/* Toggle Perspective Tabs */}
        <div id="try-on-tabs" className="mb-4 flex bg-slate-900 border border-slate-800 p-1 rounded-xl self-start space-x-1">
          <button
            onClick={() => setTryOnTab("mirror")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              tryOnTab === "mirror" 
                ? "bg-amber-500 text-slate-950 font-black shadow-lg" 
                : "text-slate-450 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Interactive Fitting Mirror</span>
          </button>
          
          <button
            onClick={() => setTryOnTab("pipeline")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              tryOnTab === "pipeline" 
                ? "bg-amber-500 text-slate-950 font-black shadow-lg" 
                : "text-slate-450 text-slate-400 hover:text-slate-200"
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>AI Process Pipeline (Ar Is Tarah)</span>
          </button>
        </div>

        {tryOnTab === "mirror" ? (
          <div className="flex-1 flex flex-col justify-between">
            {/* Simple English Instruction Bar */}
            <div className="bg-amber-500/10 border border-amber-500/15 px-3 py-2 rounded-xl text-center text-xs text-amber-400 font-sans flex items-center justify-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              <span><strong>Easy Fitting:</strong> Drag the dress directly with your finger/mouse, or use the quick body snap buttons below to align automatically!</span>
            </div>

            {/* Pointer events canvas target wrapper */}
            <div 
              className="relative w-full h-[380px] mt-4 bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center border border-slate-800 cursor-grab active:cursor-grabbing"
              onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
              onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={(e) => {
                if (e.touches[0]) handleStart(e.touches[0].clientX, e.touches[0].clientY);
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
              }}
              onTouchEnd={handleEnd}
            >
              {/* Webcam view backdrop vs Preset Model Avatar style */}
              {isWebcamActive ? (
                <video
                  ref={activeWebcamStream}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <>
                  <img
                    src={customAvatarUrl || activeAvatar.url}
                    alt="Model Pose Avatar"
                    className="w-full h-full object-cover opacity-70 transition duration-300 pointer-events-none"
                  />
                  
                  {customAvatarUrl && (
                    <div id="custom-photo-badge" className="absolute top-16 right-4 z-40 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1.5 rounded-xl text-[9px] text-emerald-400 font-mono flex items-center space-x-1.5 shadow-lg select-none">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>Custom Photo Fit Active</span>
                    </div>
                  )}
                  
                  {/* INTERACTIVE BODY HOTSPOTS EXPLAINER FOR DRESS ADJUSTMENT */}
                  <div className="absolute inset-y-0 left-3 flex flex-col justify-around py-10 z-30 pointer-events-auto">
                    <span className="text-[9px] text-amber-500/95 font-bold uppercase tracking-widest bg-slate-950/80 p-1 px-2 border border-slate-800 rounded-lg select-none mb-1">
                      Body Level Snaps
                    </span>
                    {[
                      { name: "Shoulder Level", label: "Snap Shoulders", pos: { x: 0, y: -50 }, scl: 1.05 },
                      { name: "Chest Level", label: "Snap Chest", pos: { x: 0, y: -18 }, scl: 1.15 },
                      { name: "Waist Level", label: "Snap Waist", pos: { x: 0, y: 15 }, scl: 1.0 },
                      { name: "Hip Level", label: "Snap Hips", pos: { x: 0, y: 50 }, scl: 1.1 }
                    ].map((item) => (
                      <button
                        key={item.name}
                        onClick={(e) => {
                          e.stopPropagation(); // Avoid triggering grab/drag events
                          setPosition(item.pos);
                          setScale(item.scl);
                        }}
                        className="flex items-center space-x-1.5 bg-slate-950/90 hover:bg-amber-500 border border-slate-805 hover:border-amber-400/25 text-slate-300 hover:text-slate-950 text-[10px] font-bold px-2 py-1.5 rounded-lg transition shadow-lg cursor-pointer transform hover:scale-105 active:scale-95 text-left"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Glowing horizontal alignment guide indicators on the model */}
                  <div className="absolute inset-x-0 inset-y-0 pointer-events-none opacity-20">
                    <div className="absolute top-[23%] left-[28%] right-[10%] border-t border-dashed border-amber-500" />
                    <div className="absolute top-[38%] left-[28%] right-[10%] border-t border-dashed border-amber-500" />
                    <div className="absolute top-[53%] left-[28%] right-[10%] border-t border-dashed border-amber-500" />
                    <div className="absolute top-[68%] left-[28%] right-[10%] border-t border-dashed border-amber-500" />
                    
                    {/* Visual Label texts aligned horizontally with the guidelines */}
                    <span className="absolute top-[19%] right-4 text-[8px] font-mono text-slate-400 uppercase tracking-widest bg-slate-950/40 p-0.5 px-1 rounded">Shoulders</span>
                    <span className="absolute top-[34%] right-4 text-[8px] font-mono text-slate-400 uppercase tracking-widest bg-slate-950/40 p-0.5 px-1 rounded">Chest</span>
                    <span className="absolute top-[49%] right-4 text-[8px] font-mono text-slate-400 uppercase tracking-widest bg-slate-950/40 p-0.5 px-1 rounded">Waistline</span>
                    <span className="absolute top-[64%] right-4 text-[8px] font-mono text-slate-400 uppercase tracking-widest bg-slate-950/40 p-0.5 px-1 rounded">Hip / Hem</span>
                  </div>
                </>
              )}

              {/* Super-imposed Dress Wear overlay layer */}
              <div 
                className="absolute z-20 pointer-events-none transition-all duration-300 ease-out select-none"
                style={{ 
                  opacity: garmentOpacity / 100,
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`
                }}
              >
                {/* Soft pulse glow design highlights on shoulders and hip boundaries */}
                <div className="relative w-40 h-60">
                  <div className="absolute top-[10%] left-[8%] w-3 h-3 bg-amber-400 border-2 border-slate-950 rounded-full shadow-lg animate-ping" />
                  <div className="absolute top-[10%] right-[8%] w-3 h-3 bg-amber-400 border-2 border-slate-950 rounded-full shadow-lg animate-ping" />
                  
                  <div className="w-full h-full rounded-2xl border-2 border-amber-500/70 shadow-xl overflow-hidden flex items-center justify-center bg-slate-950/40">
                    <img
                      src={activeGarment.overlayBg}
                      alt="Apparel Texture Template"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* AR coordinate tracking layout lines */}
              <div className="absolute inset-0 border border-slate-800/40 pointer-events-none">
                <div className="absolute top-2 left-2 border-t-2 border-l-2 border-slate-700 w-4 h-4" />
                <div className="absolute top-2 right-2 border-t-2 border-r-2 border-slate-700 w-4 h-4" />
                <div className="absolute bottom-2 left-2 border-b-2 border-l-2 border-slate-700 w-4 h-4" />
                <div className="absolute bottom-2 right-2 border-b-2 border-r-2 border-slate-700 w-4 h-4" />
              </div>
            </div>

            {/* Live Alignment Coordinate Indicators */}
            <div className="absolute bottom-16 left-6 z-20 bg-slate-950/85 border border-slate-800 p-2 rounded-lg text-[9px] font-mono leading-relaxed max-w-[150px] pointer-events-none">
              <span className="text-amber-500 font-bold block bg-slate-950">FIT TRACKER</span>
              <span className="text-slate-400 block">Position: X {position.x}px, Y {position.y}px</span>
              <span className="text-slate-400 block">Scale Level: {scale.toFixed(2)}x</span>
              <span className="text-slate-400 block font-semibold">{isDragging ? "DRAGGING CLOTH..." : "STITCH ALIGNED"}</span>
            </div>

            {/* Avatar switch button bar & Web camera controller */}
            <div className="w-full mt-4 flex justify-between items-center bg-slate-950/90 border border-slate-850 p-2.5 rounded-xl">
              <span className="text-slate-400 text-xs pl-2">
                Trying on: <strong className="text-slate-200">{activeGarment.name}</strong>
              </span>

              <div className="flex gap-2">
                {!isWebcamActive && (
                  <div className="flex bg-slate-900 border border-slate-800 p-0.5 rounded-lg space-x-1">
                    {AVATARS.map(avatar => (
                       <button
                         key={avatar.id}
                         onClick={() => setSelectedAvatarId(avatar.id)}
                         className={`p-1 px-2.5 rounded-md text-[10px] font-sans font-medium transition cursor-pointer ${
                           selectedAvatarId === avatar.id ? "bg-slate-800 text-amber-500 font-extrabold" : "text-slate-400 hover:text-slate-200"
                         }`}
                       >
                         {avatar.gender === "male" ? "Male Avatar" : "Female Avatar"}
                       </button>
                    ))}
                  </div>
                )}
                
                <button
                  onClick={toggleWebcamStream}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-3 py-1.5 rounded-lg font-bold text-[10px] flex items-center space-x-1.5 cursor-pointer shadow-md transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{isWebcamActive ? "Show Avatar Image" : "Try with Webcam"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-slate-900/40 p-4 rounded-xl border border-slate-850/80 space-y-5 overflow-y-auto max-h-[480px]">
            {/* Pipeline Selector Segment */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 space-y-2.5 text-left">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold">Try Different Neural Pipeline</span>
                <span className="text-[9px] font-mono text-emerald-400 font-medium">Click a pipeline model to hot-swap architecture</span>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 flex-wrap">
                {PIPELINES.map((pipeline) => (
                  <button
                    key={pipeline.id}
                    type="button"
                    onClick={() => setSelectedPipelineId(pipeline.id)}
                    className={`p-2.5 rounded-lg border text-left transition select-none cursor-pointer flex flex-col justify-between ${
                      selectedPipelineId === pipeline.id
                        ? "border-amber-500 bg-amber-500/10"
                        : "border-slate-850 bg-slate-900/50 text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                    }`}
                  >
                    <div>
                      <span className={`text-[11px] font-bold block ${
                        selectedPipelineId === pipeline.id ? "text-amber-400 font-black" : "text-slate-350"
                      }`}>
                        {pipeline.id.toUpperCase()}
                      </span>
                      <span className="text-[9px] opacity-60 block truncate font-mono">{pipeline.tag}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Pipeline Header Metrics */}
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-left">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-amber-400 animate-pulse" />
                    <h4 className="text-sm font-bold text-slate-100">{pipeline.name}</h4>
                    <span className={`text-[9px] uppercase font-mono px-1.5 py-0.5 rounded font-bold border ${pipeline.primaryColor}`}>
                      {pipeline.tag}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-slate-404 leading-relaxed font-sans max-w-xl">
                    {pipeline.description}
                  </p>
                </div>

                <div className="flex space-x-4 pr-1 shrink-0 font-mono text-xs">
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 block leading-none mb-1">LPIPS Accuracy</span>
                    <span className="text-emerald-450 text-emerald-400 font-bold block text-sm">{pipeline.accuracy}</span>
                  </div>
                  <div className="text-right border-l border-slate-800 pl-4">
                    <span className="text-[9px] text-slate-500 block leading-none mb-1">Latency (s)</span>
                    <span className="text-amber-500 font-bold block text-sm">{pipeline.latency}</span>
                  </div>
                </div>
              </div>
            </div>



            {/* Dynamic Neural Flow Diagram Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-center">
              
              {/* Column 1: INPUT PORT (User image, flat dress) */}
              <div className="md:col-span-3 space-y-3">
                <div className="bg-slate-950 p-2.5 border border-slate-800 rounded-xl space-y-1.5 shadow">
                  <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block font-bold">User's Image</span>
                  <div className="relative aspect-square w-16 mx-auto rounded-lg overflow-hidden border border-slate-800">
                    <img 
                      src={customAvatarUrl || activeAvatar.url} 
                      alt="User Source" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[8px] font-mono text-slate-500 block truncate">
                    {customAvatarUrl ? "Custom Upload" : "Atelier Avatar"}
                  </span>
                </div>

                <div className="bg-slate-950 p-2.5 border border-slate-800 rounded-xl space-y-1.5 shadow">
                  <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block font-bold">Cloth Image</span>
                  <div className="relative aspect-square w-16 mx-auto rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                    <img 
                      src={activeGarment.overlayBg} 
                      alt="Garment Flat" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[8px] font-mono text-slate-500 block truncate">{activeGarment.name}</span>
                </div>
              </div>

              {/* Column 2: PREPROCESSING TRIGGER */}
              <div className="md:col-span-1 flex md:flex-col items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                <div className="md:-rotate-90 text-[10px] uppercase font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg tracking-widest leading-none font-mono">
                  preprocessing
                </div>
                <div className="w-1 h-8 bg-gradient-to-b from-amber-500/40 to-transparent hidden md:block" />
              </div>

              {/* Column 3: INTERMEDIATE PIPELINE CHANNELS */}
              <div className="md:col-span-5 space-y-2.5 text-left">
                {pipeline.steps.map((step, idx) => (
                  <div 
                    key={idx} 
                    className="bg-slate-950/80 p-2 rounded-xl border border-slate-850 flex items-center justify-between gap-3 text-xs hover:border-slate-800 transition"
                  >
                    <div className="space-y-0.5 flex-1 min-w-0 pr-1">
                      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                        <span className={`text-[8px] uppercase font-mono px-1 py-0.5 rounded font-bold ${pipeline.primaryColor}`}>
                          {step.model}
                        </span>
                        <strong className="text-[10px] text-slate-200 block truncate">{step.name}</strong>
                      </div>
                      <p className="text-[9px] text-slate-404 text-slate-400 leading-normal">{step.desc}</p>
                    </div>

                    {/* Visual representations corresponding step configuration */}
                    <div className="w-10 h-10 rounded border border-slate-850 bg-slate-900 overflow-hidden flex-shrink-0 flex items-center justify-center relative">
                      {(() => {
                        switch (step.visualType) {
                          case "mask":
                            return (
                              <img 
                                src={activeGarment.overlayBg} 
                                alt="Mask representation" 
                                className="w-full h-full object-cover filter brightness-50 contrast-150" 
                                style={{ filter: "brightness(0) invert(1)" }}
                              />
                            );
                          case "pose":
                            return (
                              <>
                                <img 
                                  src={customAvatarUrl || activeAvatar.url} 
                                  alt="Pose mapping background" 
                                  className="w-full h-full object-cover opacity-20" 
                                />
                                <svg className="absolute inset-x-0 inset-y-0 w-full h-full" viewBox="0 0 20 20">
                                  <line x1="10" y1="3" x2="10" y2="13" stroke={pipeline.accentRaw} strokeWidth="1" />
                                  <line x1="6" y1="5" x2="14" y2="5" stroke="#f43f5e" strokeWidth="1" />
                                  <line x1="6" y1="5" x2="4" y2="10" stroke="#10b981" strokeWidth="1" />
                                  <line x1="14" y1="5" x2="16" y2="10" stroke="#10b981" strokeWidth="1" />
                                  <circle cx="10" cy="2" r="1.5" fill={pipeline.accentRaw} />
                                  <circle cx="6" cy="5" r="1.2" fill="#f43f5e" />
                                  <circle cx="14" cy="5" r="1.2" fill="#f43f5e" />
                                </svg>
                              </>
                            );
                          case "segment":
                            return (
                              <div className="absolute inset-0 bg-slate-950 relative overflow-hidden">
                                <div className="absolute top-[8%] left-[30%] right-[30%] h-[20%] bg-emerald-500 rounded-full" />
                                <div className="absolute top-[28%] left-[15%] right-[15%] h-[50%] bg-purple-500 rounded-sm" />
                                <div className="absolute top-[28%] left-[2%] w-[10%] h-[40%] bg-cyan-400 rounded-sm" />
                                <div className="absolute top-[28%] right-[2%] w-[10%] h-[40%] bg-cyan-400 rounded-sm" />
                                <div className="absolute bottom-0 left-[20%] right-[20%] h-[20%] bg-orange-500" />
                              </div>
                            );
                          case "keypoints":
                            return (
                              <div className="w-full h-full bg-slate-950 border border-slate-850 p-1 text-[5px] font-mono text-amber-500 overflow-hidden leading-tight flex flex-col justify-between">
                                <span>{"{"}vector:</span>
                                <span className="text-slate-500 truncate">sh_y: {position.y + 110}</span>
                                <span className="text-slate-500 truncate font-bold">X: {position.x}</span>
                                <span>{"}"}</span>
                              </div>
                            );
                          case "clip":
                            return (
                              <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center relative">
                                <span className="font-mono text-[7px] text-indigo-400 font-bold animate-pulse">CLIP</span>
                                <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 20 20">
                                  <circle cx="10" cy="10" r="8" stroke="#6366f1" strokeWidth="0.5" fill="none" strokeDasharray="2" />
                                  <line x1="2" y1="10" x2="18" y2="10" stroke="#6366f1" strokeWidth="0.5" />
                                </svg>
                              </div>
                            );
                          case "diffusion":
                          case "denoise":
                            return (
                              <div className="w-full h-full bg-slate-950 relative flex items-center justify-center">
                                <div className="absolute inset-0 opacity-40 mix-blend-overlay" style={{ backgroundImage: "repeating-radial-gradient(circle, #fff 0px, #000 2.5px)" }} />
                                <span className="text-[7px] text-indigo-300 font-mono block relative z-10 font-black animate-pulse uppercase tracking-wider">UNet noise</span>
                              </div>
                            );
                          case "vae":
                            return (
                              <div className="w-full h-full bg-slate-950 flex flex-col justify-around items-center p-0.5">
                                <span className="text-[6px] scale-90 font-mono text-indigo-400 font-medium select-none">Latent-Z</span>
                                <div className="flex justify-between items-center w-full px-1">
                                  <div className="w-1.5 h-1.5 rounded bg-indigo-500" />
                                  <div className="border-t border-dashed border-indigo-600 w-3" />
                                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping" />
                                </div>
                              </div>
                            );
                          case "texture":
                            return (
                              <div className="w-full h-full bg-slate-950 relative overflow-hidden flex items-center justify-center">
                                <img 
                                  src={activeGarment.overlayBg} 
                                  alt="Texture extraction" 
                                  className="w-full h-full object-cover filter contrast-200 grayscale opacity-80" 
                                />
                                <div className="absolute inset-x-0 h-0.5 bg-emerald-400 animate-pulse top-1/2" />
                              </div>
                            );
                          case "dual-attn":
                            return (
                              <div className="w-full h-full bg-slate-955 bg-slate-950 flex flex-col justify-center items-center font-mono text-[5.5px] text-emerald-400 leading-none">
                                <div className="flex space-x-0.5 mb-0.5 font-bold">
                                  <div className="w-1.5 h-1.5 bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[4px]">K</div>
                                  <div className="w-1.5 h-1.5 bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[4px]">Q</div>
                                  <div className="w-1.5 h-1.5 bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[4px]">V</div>
                                </div>
                                <span className="text-[5px] text-slate-500">Cross-Attn</span>
                              </div>
                            );
                          case "occl":
                            return (
                              <div className="w-full h-full bg-slate-950 flex flex-col justify-center items-center space-y-0.5 relative">
                                <div className="w-6 h-1 rounded bg-amber-500/80 transform -skew-x-12" />
                                <div className="w-6 h-1 rounded bg-emerald-500/80 transform -skew-x-12 animate-pulse" />
                                <div className="w-6 h-1 rounded bg-slate-800 transform -skew-x-12" />
                              </div>
                            );
                          case "densepose":
                            return (
                              <div className="w-full h-full bg-slate-950 relative overflow-hidden flex items-center justify-center">
                                <img 
                                  src={customAvatarUrl || activeAvatar.url} 
                                  alt="Mannequin" 
                                  className="w-full h-full object-cover opacity-20" 
                                />
                                <div className="absolute inset-0 opacity-40 flex flex-wrap gap-1 p-1 justify-center items-center">
                                  {[...Array(9)].map((_, i) => (
                                    <div key={i} className="w-[1.5px] h-[1.5px] rounded-full bg-amber-500" />
                                  ))}
                                </div>
                              </div>
                            );
                          case "gwn":
                            return (
                              <div className="w-full h-full bg-slate-950 p-1 font-mono text-[3.5px] text-amber-500 leading-none flex flex-col justify-between">
                                <span className="text-slate-500 font-bold block bg-slate-950/20 select-none font-bold">4X4 WARP</span>
                                <span>[1.05 0.00]</span>
                                <span>[-12  35]</span>
                              </div>
                            );
                          case "flow":
                            return (
                              <div className="w-full h-full bg-slate-950 relative flex items-center justify-center text-amber-500">
                                <svg className="w-full h-full absolute inset-0 text-amber-500 animate-pulse" viewBox="0 0 20 20">
                                  <path d="M2,2 L10,10 L18,2" fill="none" stroke="currentColor" strokeWidth="0.8" />
                                  <path d="M4,18 L10,12 L16,18" fill="none" stroke="currentColor" strokeWidth="0.8" />
                                </svg>
                              </div>
                            );
                          case "alpha":
                            return (
                              <div className="w-full h-full bg-slate-950 flex flex-col justify-center items-center text-amber-400 text-xs">
                                <span className="text-[12px] font-black tracking-widest leading-none">α</span>
                                <span className="text-[5px] text-slate-400 font-mono uppercase">Matte</span>
                              </div>
                            );
                          default:
                            return <Cpu className="w-4 h-4 text-slate-400" />;
                        }
                      })()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Column 4: COMBINED COMPILER PIPELINE STAGE */}
              <div className="md:col-span-1 flex md:flex-col items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <div className="md:-rotate-90 text-[10px] uppercase font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded-lg tracking-widest leading-none font-mono">
                  final output
                </div>
              </div>

              {/* Column 5: FINAL SUPER-IMPOSED CONVERGED PORTRAIT */}
              <div className="md:col-span-2 bg-slate-950 p-2.5 border border-slate-850 rounded-xl space-y-1.5 shadow">
                <span className="text-[8px] uppercase font-mono tracking-wider text-emerald-400 font-bold block">User wearing the selected dress</span>
                
                <div className="relative aspect-[2/3] w-16 mx-auto rounded overflow-hidden border border-slate-850 bg-slate-900">
                  <img 
                    src={customAvatarUrl || activeAvatar.url} 
                    alt="Final converged avatar backdrop" 
                    className="w-full h-full object-cover opacity-50"
                  />
                  {/* Dynamic composite placement overlay */}
                  <div 
                    className="absolute z-10 pointer-events-none opacity-80"
                    style={{
                      top: "20%",
                      left: "15%",
                      right: "15%",
                      bottom: "10%"
                    }}
                  >
                    <img 
                      src={activeGarment.overlayBg} 
                      alt="Overlay flat mockup" 
                      className="w-full h-full object-cover rounded shadow"
                    />
                  </div>
                </div>

                <span className="text-[7px] font-mono text-emerald-400 block p-0.5 rounded bg-emerald-500/10 border border-emerald-500/15 uppercase">Blended OK</span>
              </div>

            </div>


          </div>
        )}
      </div>

      {/* Calibration panel */}
      <div className="lg:col-span-4 flex flex-col space-y-4">
        
        {/* Choose dress */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/80">
            <Layers className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">1. Select Garment</h4>
          </div>
          
          <div className="space-y-2">
            {TRY_ON_GARMENTS.map(garm => (
              <button
                key={garm.id}
                onClick={() => {
                  setSelectedGarmentId(garm.id);
                  // Auto reset coordinates on dress selection
                  setPosition({ x: 0, y: -20 });
                }}
                className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex justify-between items-center ${
                  selectedGarmentId === garm.id
                    ? "bg-slate-850 border-amber-500/40 text-slate-100 font-semibold"
                    : "bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-300"
                }`}
              >
                <div>
                  <span className="block font-medium">{garm.name}</span>
                  <span className="text-[9px] opacity-60 block">{garm.category}</span>
                </div>
                {selectedGarmentId === garm.id && <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Model or Custom Photo */}
        <div id="step-model-upload" className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/85">
            <User className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">2. Model or Custom Photo</h4>
          </div>
          
          <div className="space-y-3.5">
            {/* Toggle view group */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsWebcamActive(false);
                }}
                className={`p-2 rounded-xl border text-center text-xs transition cursor-pointer font-bold ${
                  !isWebcamActive 
                    ? "border-amber-500 bg-amber-500/10 text-amber-500 shadow"
                    : "border-slate-800 bg-slate-950/40 text-slate-400 hover:text-slate-250 hover:border-slate-700"
                }`}
              >
                Static Photo View
              </button>
              
              <button
                type="button"
                onClick={toggleWebcamStream}
                className={`p-2 rounded-xl border text-center text-xs transition cursor-pointer flex items-center justify-center space-x-1.5 font-bold ${
                  isWebcamActive 
                    ? "border-amber-500 bg-amber-500/10 text-amber-500 shadow"
                    : "border-slate-800 bg-slate-950/40 text-slate-400 hover:text-slate-250 hover:border-slate-700"
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Webcam Mode</span>
              </button>
            </div>

            {!isWebcamActive && (
              <div className="space-y-3">
                {/* Preset model choices */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">Atelier Models:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {AVATARS.map(avatar => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => {
                          setSelectedAvatarId(avatar.id);
                          setCustomAvatarUrl(null); // Clear custom upload when model clicked
                        }}
                        className={`p-1.5 rounded-lg text-center text-[10px] sm:text-xs font-sans font-medium border transition cursor-pointer ${
                          selectedAvatarId === avatar.id && !customAvatarUrl
                            ? "bg-slate-850 border-amber-500/40 text-amber-500 font-extrabold shadow"
                            : "bg-slate-950/40 border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800"
                        }`}
                      >
                        {avatar.gender === "male" ? "Anand (Male)" : "Meera (Female)"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Image drag & drop and click zone */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] uppercase font-mono tracking-wider">
                    <span className="text-slate-500">Or Try Your Photo:</span>
                    {customAvatarUrl && (
                      <button
                        type="button"
                        onClick={clearCustomAvatar}
                        className="text-red-400 hover:text-red-300 underline cursor-pointer font-bold"
                      >
                        Reset Models
                      </button>
                    )}
                  </div>

                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-4 text-center transition cursor-pointer flex flex-col items-center justify-center min-h-[95px] select-none ${
                      isDraggingFile 
                        ? "border-amber-500 bg-amber-500/10" 
                        : customAvatarUrl 
                        ? "border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500/60" 
                        : "border-slate-800 bg-slate-950/40 hover:border-slate-705 hover:bg-slate-950/70"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="custom-photo-upload-input"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {customAvatarUrl ? (
                      <div className="space-y-1 text-center">
                        <Upload className="w-4 h-4 text-emerald-400 mx-auto animate-bounce mb-1" />
                        <span className="text-emerald-400 font-bold text-[10px] block uppercase font-mono">Uploaded Successfully</span>
                        <span className="text-[9px] text-slate-400 block max-w-[180px] truncate mx-auto leading-normal">
                          Drag and pinch dress below to align.
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <Upload className="w-5 h-5 text-amber-500 mx-auto opacity-75 animate-pulse" />
                        <div>
                          <span className="text-slate-200 text-xs font-bold block">Drag & Drop Your Image</span>
                          <span className="text-[10px] text-slate-500 block">or click to choose files</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {isWebcamActive && (
              <p className="text-[10px] text-slate-400 bg-slate-950/50 p-2.5 rounded-xl border border-slate-850 text-center leading-normal">
                Camera feed active. Fit the overlay garment with cursor dragging controls directly on top of your screen coordinates!
              </p>
            )}
          </div>
        </div>

        {/* Quick Body Snap Alignment Helper Box */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/80">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">3. Position & Fit</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            Choose a target to immediately auto-align and scale the dress pattern onto that body part:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Shoulders Fit", sub: "Align shoulders", pos: { x: 0, y: -50 }, scl: 1.05 },
              { label: "Chest Fitting", sub: "Align chest span", pos: { x: 0, y: -18 }, scl: 1.15 },
              { label: "Waistline Curve", sub: "Align waistline", pos: { x: 0, y: 15 }, scl: 1.0 },
              { label: "Hip Contour", sub: "Align hips/bottom", pos: { x: 0, y: 50 }, scl: 1.1 }
            ].map((part) => (
              <button
                key={part.label}
                onClick={() => {
                  setPosition(part.pos);
                  setScale(part.scl);
                }}
                className="bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/50 p-2.5 rounded-xl text-left transition select-none cursor-pointer flex flex-col justify-between h-14"
              >
                <span className="text-[11px] text-amber-400 font-bold block leading-tight">{part.label}</span>
                <span className="text-[9px] text-slate-400 block">{part.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Dress Alignment Helpers or buttons */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800/80">
            <Sliders className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">4. Fine-tuning Calibration</h4>
          </div>

          {/* Quick Adjustment Buttons in Simple English */}
          <div className="space-y-3">
            <span className="text-[10px] text-slate-400 block font-mono">Manual Position Adjustment keys:</span>
            <div className="grid grid-cols-3 gap-1.5 max-w-[180px] mx-auto">
              <div />
              <button 
                onClick={() => setPosition(p => ({ ...p, y: (p.y - 12) as any }))}
                className="bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-200 p-1.5 rounded flex justify-center cursor-pointer"
                title="Move Dress Up"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />

              <button 
                onClick={() => setPosition(p => ({ ...p, x: (p.x - 12) as any }))}
                className="bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-200 p-1.5 rounded flex justify-center cursor-pointer"
                title="Move Dress Left"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setPosition({ x: 0, y: -20 })}
                className="bg-slate-950 border border-slate-800 hover:bg-slate-850 text-amber-500 text-[9px] font-mono font-bold uppercase rounded flex items-center justify-center cursor-pointer"
              >
                Reset
              </button>
              <button 
                onClick={() => setPosition(p => ({ ...p, x: (p.x + 12) as any }))}
                className="bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-200 p-1.5 rounded flex justify-center cursor-pointer"
                title="Move Dress Right"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              <div />
              <button 
                onClick={() => setPosition(p => ({ ...p, y: (p.y + 12) as any }))}
                className="bg-slate-950 border border-slate-800 hover:bg-slate-850 text-slate-200 p-1.5 rounded flex justify-center cursor-pointer"
                title="Move Dress Down"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <div />
            </div>
          </div>

          <div className="space-y-3 pt-2 text-xs">
            {/* Scale Adjuster */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-slate-300">
                <span>Enlarge or Shrink Dress (Zoom)</span>
                <span className="text-amber-500 font-bold">{Math.round(scale * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.6"
                step="0.05"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full accent-amber-500 h-1 bg-slate-950 rounded cursor-pointer"
              />
            </div>

            {/* Rotation Adjuster */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-slate-300">
                <span>Rotate Angle</span>
                <span className="text-amber-500 font-bold">{rotation}°</span>
              </div>
              <input
                type="range"
                min="-45"
                max="45"
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full accent-amber-500 h-1 bg-slate-950 rounded cursor-pointer"
              />
            </div>

            {/* Opacity slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono text-slate-300">
                <span>Dress Cloth Visibility (Opacity)</span>
                <span className="text-amber-500 font-bold">{garmentOpacity}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={garmentOpacity}
                onChange={(e) => setGarmentOpacity(Number(e.target.value))}
                className="w-full accent-amber-500 h-1 bg-slate-950 rounded cursor-pointer"
              />
            </div>
          </div>

          {savedMeasurements && (
            <div className="bg-emerald-500/10 border border-emerald-500/15 rounded-xl p-3 flex flex-col space-y-1 text-[10px] text-slate-350">
              <div className="flex items-center space-x-1 font-bold text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Using Custom Scan Measurements:</span>
              </div>
              <div>Bust Width: {savedMeasurements.chest}</div>
              <div>Waist Span: {savedMeasurements.waist}</div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

