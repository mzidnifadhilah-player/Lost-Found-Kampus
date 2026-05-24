import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  Search,
  Filter,
  Calendar,
  MapPin,
  User,
  Lock,
  Shield,
  CheckCircle2,
  Clock,
  ArrowLeft,
  BookOpen,
  Terminal,
  Settings,
  Database,
  Code,
  Download,
  RefreshCw,
  Plus,
  X,
  Share2,
  FileCode,
  Check,
  ChevronRight,
  HelpCircle,
  Menu,
  FileText,
  UserCheck,
  Smartphone,
  Info,
  CalendarDays,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import {
  SYSTEM_ANALYSIS,
  DIAGRAMS,
  LARAVEL_CODE_SNIPPETS,
  DIRECTORY_STRUCTURE,
  AUTH_FLOWS,
  DEPLOYMENT_STEPS
} from './data/laravelCode';

// System model definitions matching Laravel tables
interface SecurityPost {
  id: number;
  post_name: string;
}

interface FoundItem {
  id: number;
  photo: string;
  item_name: string;
  found_location: string;
  description: string;
  found_at: string; // ISO String
  security_post_id: number;
  status: 'tersedia' | 'sudah_diambil';
  created_at: string;
  category?: string;
}

// Default initial database seed
const LOCAL_STORAGE_KEY_ITEMS = 'campus_lost_found_items';
const INITIAL_SECURITY_POSTS: SecurityPost[] = [
  { id: 1, post_name: "Satpam Depan Gerbang Utama" },
  { id: 2, post_name: "Satpam Dekat Gedung Parkir" }
];

const INITIAL_FOUND_ITEMS: FoundItem[] = [
  {
    id: 1,
    photo: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
    item_name: "Jaket Almamater Biru Navy",
    found_location: "Kantin Fakultas Teknik (Meja Barat)",
    description: "Jaket almamater berlogo kampus ukuran L. Ditemukan tertinggal di kursi kantin setelah jam makan siang. Ada kunci gembok kecil di saku kanan.",
    found_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
    security_post_id: 1,
    status: 'tersedia',
    created_at: new Date().toISOString(),
    category: "Pakaian"
  },
  {
    id: 2,
    photo: "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80",
    item_name: "Kunci Motor Honda Vario (Gantungan Merah)",
    found_location: "Gedung Kuliah Bersama (GKB 1) Lt. 3",
    description: "Kunci motor vario hitam dengan gantungan karet bertuliskan 'Honda' warna merah. Tertancap di pintu laci meja kelas 304.",
    found_at: new Date(Date.now() - 1000 * 60 * 600).toISOString(), // 10 hours ago
    security_post_id: 2,
    status: 'tersedia',
    created_at: new Date().toISOString(),
    category: "Aksesoris"
  },
  {
    id: 3,
    photo: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80",
    item_name: "Tumbler Thermos Hitam Polos",
    found_location: "Perpustakaan Lt. 2 (Area Workspace)",
    description: "Botol minum stainless steel merek Thermos warna hitam doff 500ml. Bersih, ada stiker astronaut kecil di bagian bawah penutup.",
    found_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    security_post_id: 1,
    status: 'sudah_diambil', // Taken, won't show in student feed based on Laravel model constraints
    created_at: new Date().toISOString(),
    category: "Lain-lain"
  },
  {
    id: 4,
    photo: "https://images.unsplash.com/photo-1609081219090-a6d81d3085bf?w=600&auto=format&fit=crop&q=80",
    item_name: "Powerbank Anker 10000mAh Hitam",
    found_location: "Masjid Ulul Albab (Tempat Wudhu Pria)",
    description: "Powerbank merek Anker warna hitam doff, kondisi fisik agak lecet di sudut atas. Ditemukan di rak penitipan barang dekat loker.",
    found_at: new Date(Date.now() - 1000 * 60 * 60 * 16).toISOString(), // 16 hours ago
    security_post_id: 2,
    status: 'tersedia',
    created_at: new Date().toISOString(),
    category: "Elektronik"
  },
  {
    id: 5,
    photo: "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=600&auto=format&fit=crop&q=80",
    item_name: "Sepatu Olahraga Specs Putih 41",
    found_location: "Lapangan Basket Kampus Barat",
    description: "Sepatu olahraga brand lokal Specs warna putih strip abu beku. Tertinggal di gazebo tribun penonton selepas kompetisi fakultas.",
    found_at: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(), // 30 hours ago
    security_post_id: 1,
    status: 'tersedia',
    created_at: new Date().toISOString(),
    category: "Pakaian"
  }
];

// Preset photos for easier reporting simulation
const PRESET_MOCK_PHOTOS = [
  { name: "Kunci Motor / Key", url: "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80" },
  { name: "Jaket Almamater", url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80" },
  { name: "Tumbler Stainless", url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80" },
  { name: "Kartu Mahasiswa & Dompet", url: "https://images.unsplash.com/photo-1627181822557-0130f165e315?w=600&auto=format&fit=crop&q=80" },
  { name: "Smartphone Case", url: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=80" }
];

export default function App() {
  // Mobile App Views: 'landing' | 'camera' | 'form' | 'student_auth' | 'student_feed' | 'student_detail' | 'satpam_auth' | 'satpam_dashboard'
  const [phoneScreen, setPhoneScreen] = useState<string>('landing');
  
  // Database State (Simulated MySQL Engine via LocalStorage)
  const [items, setItems] = useState<FoundItem[]>([]);
  const [securityPosts] = useState<SecurityPost[]>(INITIAL_SECURITY_POSTS);
  
  // Student Login and Filter states
  const [studentEmail, setStudentEmail] = useState<string>('');
  const [studentName, setStudentName] = useState<string>('');
  const [isStudentLoggedIn, setIsStudentLoggedIn] = useState<boolean>(false);
  const [studentEmailError, setStudentEmailError] = useState<string>('');
  
  // Feed search & filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterPost, setFilterPost] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [viewingItem, setViewingItem] = useState<FoundItem | null>(null);

  // Form State under "Sisi Penemu" (Tanpa Login, < 10 Detik)
  const [formPhoto, setFormPhoto] = useState<string>(PRESET_MOCK_PHOTOS[0].url);
  const [formItemName, setFormItemName] = useState<string>('');
  const [formLocation, setFormLocation] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formPostId, setFormPostId] = useState<number>(1);
  const [formCategory, setFormCategory] = useState<string>('Elektronik');
  const [countdownTimer, setCountdownTimer] = useState<number>(10);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [lastReportedItem, setLastReportedItem] = useState<FoundItem | null>(null);

  // Satpam/Admin Authenticated states
  const [satpamEmail, setSatpamEmail] = useState<string>('');
  const [satpamPassword, setSatpamPassword] = useState<string>('');
  const [isSatpamLoggedIn, setIsSatpamLoggedIn] = useState<boolean>(false);
  const [satpamError, setSatpamError] = useState<string>('');
  const [filamentFilterStatus, setFilamentFilterStatus] = useState<string>('semua');
  const [adminEditingItem, setAdminEditingItem] = useState<FoundItem | null>(null);

  // Right Panel: Export Documentation Selector
  const [specsActiveTab, setSpecsActiveTab] = useState<string>('analysis');
  const [copiedSnippetIndex, setCopiedSnippetIndex] = useState<number | null>(null);
  const [isCopiedText, setIsCopiedText] = useState<boolean>(false);
  
  // Form add-item in Filament Admin
  const [isAdminAdding, setIsAdminAdding] = useState<boolean>(false);
  const [deletingItemId, setDeletingItemId] = useState<number | null>(null);

  // Live Camera stream reference
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Initialize DB from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_ITEMS);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        setItems(INITIAL_FOUND_ITEMS);
      }
    } else {
      setItems(INITIAL_FOUND_ITEMS);
      localStorage.setItem(LOCAL_STORAGE_KEY_ITEMS, JSON.stringify(INITIAL_FOUND_ITEMS));
    }
  }, []);

  // Save changes back to DB
  const saveToDatabase = (updatedItems: FoundItem[]) => {
    setItems(updatedItems);
    localStorage.setItem(LOCAL_STORAGE_KEY_ITEMS, JSON.stringify(updatedItems));
  };

  // 10-Second Speed Timer countdown simulation when Penemu is filling the form
  useEffect(() => {
    let interval: any;
    if (phoneScreen === 'form' && countdownTimer > 0 && !isSubmitting && !submissionSuccess) {
      interval = setInterval(() => {
        setCountdownTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [phoneScreen, countdownTimer, isSubmitting, submissionSuccess]);

  // Handle active camera streaming
  useEffect(() => {
    if (cameraActive && phoneScreen === 'camera') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          mediaStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.warn("Camera streaming not supported or blocked by frame sandbox:", err);
          setCameraActive(false); // fall-back gracefully to preset gallery simulation
        });
    } else {
      stopCameraStream();
    }
    return () => stopCameraStream();
  }, [cameraActive, phoneScreen]);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  // Capture Photo action
  const capturePhoto = () => {
    if (cameraActive && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 600;
      canvas.height = videoRef.current.videoHeight || 450;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setFormPhoto(dataUrl);
      }
      stopCameraStream();
      setCameraActive(false);
    }
    setCountdownTimer(10); // Start 10 seconds recommendation
    setPhoneScreen('form');
  };

  // select preset image as immediate camera mock
  const selectPresetPhoto = (url: string) => {
    setFormPhoto(url);
    stopCameraStream();
    setCameraActive(false);
    setCountdownTimer(10);
    setPhoneScreen('form');
  };

  // Submission handler (Penemu - Tanpa Login)
  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formItemName.trim() || !formLocation.trim()) return;

    setIsSubmitting(true);

    // Simulate database lag
    setTimeout(() => {
      const newItem: FoundItem = {
        id: items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1,
        photo: formPhoto,
        item_name: formItemName,
        found_location: formLocation,
        description: formDescription || "Tidak ada deskripsi tambahan.",
        found_at: new Date().toISOString(), // Real timestamp from client browser
        security_post_id: Number(formPostId),
        status: 'tersedia',
        created_at: new Date().toISOString(),
        category: formCategory
      };

      const updated = [newItem, ...items];
      saveToDatabase(updated);
      setLastReportedItem(newItem);
      setIsSubmitting(false);
      setSubmissionSuccess(true);
    }, 800);
  };

  // Reset report state
  const resetReportForm = () => {
    setFormItemName('');
    setFormLocation('');
    setFormDescription('');
    setFormPostId(1);
    setFormCategory('Elektronik');
    setSubmissionSuccess(false);
    setLastReportedItem(null);
    setPhoneScreen('landing');
  };

  // Student auth handler (requires campus domain format matching middleware rules)
  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentEmailError('');
    
    const emailLower = studentEmail.trim().toLowerCase();
    
    if (!emailLower) {
      setStudentEmailError('Email wajib diisi.');
      return;
    }
    
    // PHP secure validation regex: .ac.id and .edu domains mapping
    const isCampusEmail = emailLower.endsWith('.ac.id') || emailLower.endsWith('.edu');
    
    if (!isCampusEmail) {
      setStudentEmailError('Format ditolak oleh Filter Guard Middleware! Wajib menggunakan email kampus resmi (*.ac.id / *.edu)');
      return;
    }

    // Capture student name from email prefix nicely
    const prefix = emailLower.split('@')[0];
    const capitalizeName = prefix.charAt(0).toUpperCase() + prefix.slice(1).replace(/[0-9.]/g, ' ');
    setStudentName(capitalizeName || 'Mahasiswa');
    setIsStudentLoggedIn(true);
    setPhoneScreen('student_feed');
  };

  // Satpam login simulation
  const handleSatpamLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setSatpamError('');
    if (satpamEmail === 'satpam@kampus.ac.id' && satpamPassword === 'satpampassing') {
      setIsSatpamLoggedIn(true);
      setPhoneScreen('satpam_dashboard');
    } else {
      setSatpamError('Akses Ditolak. Kredensial tidak terdaftar pada Filament Security Guard.');
    }
  };

  // Mark item taken in satpam panel (updates global state & updates simulated database)
  const handleToggleStatus = (itemId: number) => {
    const updated = items.map(item => {
      if (item.id === itemId) {
        const nextStatus = item.status === 'tersedia' ? 'sudah_diambil' : 'tersedia';
        return { ...item, status: nextStatus as 'tersedia' | 'sudah_diambil' };
      }
      return item;
    });
    saveToDatabase(updated);
  };

  // Delete item strictly from database simulation (in admin panel)
  const handleDeleteItem = (itemId: number) => {
    setDeletingItemId(itemId);
  };

  const confirmDelete = () => {
    if (deletingItemId !== null) {
      const updated = items.filter(item => item.id !== deletingItemId);
      saveToDatabase(updated);
      setDeletingItemId(null);
    }
  };

  // Admin Custom Item Creation directly in Filament Mockup Board
  const handleAdminCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    const target = e.target as any;
    const name = target.admin_name.value;
    const loc = target.admin_location.value;
    const desc = target.admin_desc.value;
    const post = Number(target.admin_post.value);
    const photoUrl = target.admin_photo.value;

    if (!name || !loc) return;

    const newItem: FoundItem = {
      id: items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1,
      photo: photoUrl || PRESET_MOCK_PHOTOS[1].url,
      item_name: name,
      found_location: loc,
      description: desc || "Dibuat langsung dari Filament Admin.",
      found_at: new Date().toISOString(),
      security_post_id: post,
      status: 'tersedia',
      created_at: new Date().toISOString()
    };

    saveToDatabase([newItem, ...items]);
    setIsAdminAdding(false);
  };

  // Filtered lists for the Locket-Style Student Feed (Hides 'sudah_diambil' item completely!)
  const filteredStudentFeedItems = useMemo(() => {
    return items.filter(item => {
      // Rule 1: Must be available ('tersedia'). 'sudah_diambil' is hidden based on course specifications
      if (item.status !== 'tersedia') return false;

      // Rule 2: Search text match (Item name or location or description)
      const q = searchQuery.toLowerCase();
      if (q && !item.item_name.toLowerCase().includes(q) &&
               !item.description.toLowerCase().includes(q) &&
               !item.found_location.toLowerCase().includes(q)) {
        return false;
      }

      // Rule 3: Post Penitipan Filter
      if (filterPost !== 'all' && item.security_post_id !== Number(filterPost)) {
        return false;
      }

      // Rule 4: Found date filter
      if (filterDate) {
        const itemDateStr = new Date(item.found_at).toISOString().split('T')[0];
        if (itemDateStr !== filterDate) return false;
      }

      // Rule 5: Category Filter
      if (filterCategory !== 'all') {
        if (!item.category || item.category.toLowerCase() !== filterCategory.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [items, searchQuery, filterPost, filterDate, filterCategory]);

  // Statistics summaries
  const stats = useMemo(() => {
    const total = items.length;
    const tersedia = items.filter(i => i.status === 'tersedia').length;
    const diambil = items.filter(i => i.status === 'sudah_diambil').length;
    const posGerbang = items.filter(i => i.security_post_id === 1).length;
    const posGedung = items.filter(i => i.security_post_id === 2).length;
    return { total, tersedia, diambil, posGerbang, posGedung };
  }, [items]);

  // Copying text command
  const carryCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippetIndex(index);
    setIsCopiedText(true);
    setTimeout(() => {
      setCopiedSnippetIndex(null);
      setIsCopiedText(false);
    }, 2000);
  };

  // Custom relative timestamp format helper
  const getRelativeTimeInIndonesian = (isoDateStr: string) => {
    const past = new Date(isoDateStr).getTime();
    const curr = new Date().getTime();
    const diffMs = curr - past;
    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return "Baru saja";
    if (minutes < 60) return `${minutes} menit yang lalu`;
    if (hours < 24) return `${hours} jam yang lalu`;
    return `${days} hari yang lalu`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans transition-all duration-300">
      
      {/* GLOBAL SYSTEM APP BAR HEADER CONTAINER */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 text-slate-950 p-2 rounded-xl shadow-lg border border-amber-400">
            <Database className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl tracking-tight text-white">Lost & Found Kampus</h1>
              <span className="bg-slate-800 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium text-amber-400 border border-slate-700">
                PWA SIMULATOR
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              Proyek Akhir Basis Data & Pemrograman Web • Laravel 12 & Filament V3 Architecture Blueprint
            </p>
          </div>
        </div>

        {/* Global Monitor Indicators helpful for learning */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs font-mono">
          <div className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
            <span className="text-slate-300">SQL ENGINE:</span>
            <span className="text-emerald-400 font-bold">LIVE SYNCED ({stats.tersedia} AKTIF)</span>
          </div>

          <div className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2">
            <span className="text-slate-300">ROLE:</span>
            <span className="text-amber-400 font-bold uppercase">
              {phoneScreen.startsWith('satpam') ? 'SATPAM (ADMIN)' : isStudentLoggedIn ? 'MAHASISWA' : 'PENEMU (TAMU)'}
            </span>
          </div>
          
          <button 
            onClick={() => {
              if (window.confirm("Reset data aplikasi kembali ke keadaan seeder awal?")) {
                localStorage.removeItem(LOCAL_STORAGE_KEY_ITEMS);
                setItems(INITIAL_FOUND_ITEMS);
                setPhoneScreen('landing');
                setIsStudentLoggedIn(false);
                setIsSatpamLoggedIn(false);
              }
            }}
            title="Reset Database Seed"
            className="bg-slate-800 hover:bg-slate-700 hover:text-white px-2.5 py-1.5 rounded-lg text-slate-400 border border-slate-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* WORKSPACESPLIT LAYOUT: LEFT PHONE GRAPHIC, RIGHT DOCUMENTATION AND METRICS */}
      <main className="flex-1 flex flex-col lg:flex-row p-4 md:p-6 gap-6 max-w-7xl mx-auto w-full">
        
        {/* LEFT WORKSPACE: HIGH FIDELITY MOBILE PHONE FRAME INTERACTION */}
        <div className="w-full lg:w-[420px] shrink-0 flex flex-col items-center">
          <div className="w-full mb-3 flex items-center justify-between text-xs text-slate-500 font-medium font-mono px-1">
            <div className="flex items-center gap-1.5 text-slate-600">
              <Smartphone className="w-4 h-4" />
              <span>HP SIMULATOR FRAME</span>
            </div>
            <span>Scale: 100% (Mobile Fluid)</span>
          </div>

          {/* PHYSICAL SMARTPHONE OUTER SHELL */}
          <div className="relative w-full max-w-[375px] h-[780px] rounded-[52px] bg-slate-950 p-3.5 shadow-2xl border-4 border-slate-800 ring-15 ring-slate-900 ring-offset-2 flex flex-col transition-all">
            
            {/* Phone Front Facing Camera Notch & Speaker Grill */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-5.5 rounded-full bg-slate-900 z-50 flex items-center justify-between px-3 ring-1 ring-slate-800 shadow-inner">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-800"></div>
              <div className="w-10 h-1 bg-slate-950 rounded-full"></div>
            </div>

            {/* Simulated Cellular Status Bar */}
            <div className="w-full h-8 flex items-center justify-between text-white px-6 text-[11px] font-semibold tracking-wide z-40 bg-slate-950 select-none">
              <span className="font-mono">03:15 </span>
              <div className="flex items-center gap-2.5">
                <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1 py-0.5 rounded border border-amber-500/20">LTE PWA</span>
                <span className="w-4 h-2.5 border border-white/60 rounded-xs relative flex items-center p-0.5">
                  <span className="w-2.5 h-full bg-emerald-400 rounded-2xs"></span>
                  <span className="w-0.5 h-1 bg-white/60 -right-1 absolute rounded-r-xs"></span>
                </span>
                <span className="text-[10px]">98%</span>
              </div>
            </div>

            {/* INNER APPLICATION CANVAS PANEL (DARK BACKGROUND MATCHING LOCKET STYLE DESIGNS PREFERENCE) */}
            <div className="flex-grow rounded-[38px] bg-black overflow-hidden relative flex flex-col shadow-inner border border-white/5 select-none">
              
              <AnimatePresence mode="wait">
                
                {/* 1. LANDING SCREEN OF INTERNAL APPLET */}
                {phoneScreen === 'landing' && (
                  <motion.div 
                    key="landing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between p-6 overflow-y-auto text-slate-100 dark-scroll"
                  >
                    {/* Kampus Branding & Hero Title */}
                    <div className="mt-8 text-center">
                      <div className="mx-auto w-14 h-14 bg-gradient-to-tr from-amber-500 to-yellow-400 rounded-2xl flex items-center justify-center text-slate-950 font-bold text-2xl shadow-xl border border-amber-300">
                        LN
                      </div>
                      <h2 className="font-display font-bold text-xl mt-3 tracking-wide">L&F KAMPUS</h2>
                      <p className="text-slate-400 text-xs mt-1 max-w-[240px] mx-auto leading-relaxed">
                        Pusat Pelaporan & Pencarian Barang Hilang Terpadu Mahasiswa & Satpam.
                      </p>
                    </div>

                    {/* Quick Access Dual Call to Actions (Split Penemu & Pencari) */}
                    <div className="flex flex-col gap-3.5 my-auto">
                      
                      {/* PENEMU BARANG OPTION: INSTANT NO LOGIN REQUIRED */}
                      <button
                        onClick={() => {
                          setFormPhoto(PRESET_MOCK_PHOTOS[0].url);
                          setPhoneScreen('camera');
                        }}
                        className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 active:scale-98 text-slate-950 font-bold p-4 rounded-2xl shadow-lg transition flex items-center justify-between text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-slate-950 text-white p-2 rounded-xl group-hover:scale-110 transition">
                            <Camera className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-[11px] uppercase tracking-wider text-slate-900 block font-extrabold opacity-75">SISI PENEMU</span>
                            <span className="text-sm block">Laporkan Barang Temuan</span>
                          </div>
                        </div>
                        <span className="text-xs bg-black/10 text-slate-950 px-2 py-1 rounded-md font-mono font-bold">Instan &lt;10s</span>
                      </button>

                      {/* MAHASISWA BARANG OPTION: SECURE STUDENT ID CARD SIGNIN */}
                      <button
                        onClick={() => {
                          if (isStudentLoggedIn) {
                            setPhoneScreen('student_feed');
                          } else {
                            setPhoneScreen('student_auth');
                          }
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-white font-semibold p-4 rounded-2xl transition flex items-center gap-3 text-left group"
                      >
                        <div className="bg-amber-500/10 text-amber-400 p-2.5 rounded-xl group-hover:scale-110 transition">
                          <User className="w-5 h-5 animate-bounce" />
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-amber-400 block font-bold">SISI MAHASISWA</span>
                          <span className="text-sm font-semibold">Cari Barang Hilang (Feed)</span>
                        </div>
                      </button>
                    </div>

                    {/* BOTTOM NAV / ADMINISTRATIVE BAR FOR SATPAM ACCESS */}
                    <div className="border-t border-slate-900 pt-4 pb-1 text-center">
                      <button
                        onClick={() => {
                          if (isSatpamLoggedIn) {
                            setPhoneScreen('satpam_dashboard');
                          } else {
                            setPhoneScreen('satpam_auth');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-slate-500 hover:text-amber-400 transition"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>SATPAM PORTAL (FILAMENT ADMIN)</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* 2. CAMERA VIEWFINDER SIMULATOR SCREEN */}
                {phoneScreen === 'camera' && (
                  <motion.div 
                    key="camera"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-black text-white"
                  >
                    {/* Header Viewfinder */}
                    <div className="p-4 flex items-center justify-between z-30 bg-black/60">
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="p-1.5 rounded-full bg-slate-900 hover:bg-slate-800 transition"
                      >
                        <ArrowLeft className="w-5 h-5 text-white" />
                      </button>
                      <span className="text-xs font-mono font-semibold tracking-wider uppercase text-amber-400">AMBIL FOTO BARANG</span>
                      <div className="w-8"></div>
                    </div>

                    {/* Viewfinder Stream Canvas Area */}
                    <div className="flex-1 relative bg-slate-950 flex flex-col justify-center overflow-hidden">
                      {cameraActive ? (
                        <video 
                          ref={videoRef}
                          autoPlay 
                          playsInline 
                          muted 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        // Mock Illustration Viewfinder if hardware blocked or chosen simulation
                        <div className="p-6 text-center text-slate-400 flex flex-col items-center justify-center h-full">
                          <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-amber-400 border border-slate-800 mb-3 animate-pulse">
                            <Camera className="w-8 h-8" />
                          </div>
                          <span className="text-xs font-semibold uppercase text-slate-300 block">SIMULASI KAMERA HP</span>
                          <p className="text-[11px] text-slate-500 mt-1.5 px-6 leading-relaxed">
                            Webcam diblokir oleh sandbox frame atau tidak terpasang. Ketuk tombol shutter di bawah untuk memproses foto simulasi secara instan.
                          </p>
                        </div>
                      )}

                      {/* Camera View Grid Lines (Camera UX Detail) */}
                      <div className="absolute inset-0 pointer-events-none border border-white/5 flex flex-col justify-between">
                        <div className="h-1/3 border-b border-white/10 flex">
                          <div className="w-1/3 border-r border-white/10"></div>
                          <div className="w-1/3 border-r border-white/10"></div>
                        </div>
                        <div className="h-1/3 border-b border-white/10 flex">
                          <div className="w-1/3 border-r border-white/10"></div>
                          <div className="w-1/3 border-r border-white/10"></div>
                        </div>
                      </div>
                    </div>

                    {/* Camera Trigger Buttons Panel */}
                    <div className="bg-black py-6 px-8 flex items-center justify-between z-10">
                      <button
                        onClick={() => setCameraActive(!cameraActive)}
                        className="text-[11px] font-semibold text-amber-400 hover:text-white transition uppercase font-mono tracking-wider"
                      >
                        {cameraActive ? "Mode Simulasi" : "Aktifkan Webcam"}
                      </button>

                      <button
                        onClick={cameraActive ? capturePhoto : () => {
                          const randomPreset = PRESET_MOCK_PHOTOS[Math.floor(Math.random() * PRESET_MOCK_PHOTOS.length)];
                          selectPresetPhoto(randomPreset.url);
                        }}
                        className="w-16 h-16 rounded-full bg-white border-4 border-slate-700 active:scale-95 hover:border-slate-500 transition shadow-lg flex items-center justify-center cursor-pointer"
                        title="Ambil Foto"
                      >
                        <div className="w-12 h-12 rounded-full bg-zinc-100 hover:bg-white border border-slate-350 flex items-center justify-center">
                          <div className="w-3.5 h-3.5 rounded-full bg-slate-900"></div>
                        </div>
                      </button>

                      <div className="w-16 text-right">
                        <span className="text-[9px] font-semibold text-slate-500 font-mono">1x LENS</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. REPORTING DOCUMENTATION FORM SCREEN (<10s SPEED FORM) */}
                {phoneScreen === 'form' && (
                  <motion.div 
                    key="form"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-zinc-950 text-white p-5 overflow-y-auto dark-scroll"
                  >
                    <div>
                      {/* Top bar back option */}
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
                        <button 
                          onClick={() => setPhoneScreen('camera')}
                          className="flex items-center gap-1.5 text-xs text-amber-500 hover:text-white transition font-medium"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Ulang Foto</span>
                        </button>
                        
                        {/* Interactive Countdown simulation */}
                        <div className="flex items-center gap-1.5 bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded text-[10px] text-amber-400 font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          <span>REKOMENDASI: {countdownTimer}s</span>
                        </div>
                      </div>

                      <h3 className="font-display font-extrabold text-lg text-white tracking-tight">Formulir Laporan Barang</h3>
                      <p className="text-xs text-slate-400 mt-1">Otomatis diisi, instan tersimpan ke pos satpam kampus.</p>

                      {/* Photo preview selected */}
                      <div className="my-4 relative h-28 rounded-2xl overflow-hidden border border-zinc-800 shadow-lg">
                        <img src={formPhoto} referrerPolicy="no-referrer" alt="Barang" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2 px-3">
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 leading-none">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                            FOTO TEREKAM (AUTO TIMESTAMP)
                          </span>
                        </div>
                      </div>

                      {/* The Actual Form Inputs */}
                      <form onSubmit={handleReportSubmit} className="space-y-3 px-0.5">
                        
                        {/* 1. Nama Barang */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nama Barang Temuan</label>
                          <input 
                            type="text"
                            required
                            placeholder="Contoh: Kunci Honda Vario Merah"
                            value={formItemName}
                            onChange={(e) => setFormItemName(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 text-sm p-2.5 rounded-xl text-white outline-none transition"
                          />
                        </div>

                        {/* Kategori Barang */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Kategori Barang</label>
                          <select 
                            value={formCategory}
                            onChange={(e) => setFormCategory(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 text-sm p-2.5 rounded-xl text-white outline-none cursor-pointer transition"
                          >
                            <option value="Elektronik">Elektronik</option>
                            <option value="Pakaian">Pakaian</option>
                            <option value="Aksesoris">Aksesoris</option>
                            <option value="Dokumen/Kartu">Dokumen/Kartu</option>
                            <option value="Lain-lain">Lain-lain</option>
                          </select>
                        </div>

                        {/* 2. Lokasi */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Lokasi Detail Ditemukan</label>
                          <input 
                            type="text"
                            required
                            placeholder="Contoh: Meja GKB 1 Lt. 3"
                            value={formLocation}
                            onChange={(e) => setFormLocation(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 text-sm p-2.5 rounded-xl text-white outline-none transition"
                          />
                        </div>

                        {/* 3. Deskripsi Singkat */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Deskripsi & Ciri (Opsional)</label>
                          <textarea 
                            rows={2}
                            placeholder="Contoh: Ada lecet kecil, logo karet honda merah."
                            value={formDescription}
                            onChange={(e) => setFormDescription(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-850 hover:border-zinc-700 focus:border-amber-400 text-xs p-2.5 rounded-xl text-white outline-none resize-none transition"
                          ></textarea>
                        </div>

                        {/* 4. Radio Button Penitipan Barang Pos Satpam */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Titipkan Di Pos Satpam:</label>
                          <div className="grid grid-cols-1 gap-2 mt-1">
                            {securityPosts.map((post) => (
                              <label 
                                key={post.id} 
                                className={`flex items-start gap-2.5 p-2 rounded-xl border text-left cursor-pointer transition ${
                                  formPostId === post.id 
                                    ? 'bg-amber-500/10 border-amber-400 text-white' 
                                    : 'bg-zinc-900/50 border-zinc-900 text-slate-400'
                                }`}
                              >
                                <input 
                                  type="radio"
                                  name="form_security_post"
                                  value={post.id}
                                  checked={formPostId === post.id}
                                  onChange={() => setFormPostId(post.id)}
                                  className="mt-0.5 accent-amber-400"
                                />
                                <div>
                                  <span className="text-[11px] block font-semibold leading-none">{post.post_name}</span>
                                  <span className="text-[9px] opacity-70 block mt-0.5 mt-1">Diarsipkan di pendaratan ini</span>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Submission Trigger */}
                        <div className="pt-4">
                          <button
                            type="submit"
                            disabled={isSubmitting || !formItemName || !formLocation}
                            className={`w-full p-3.5 rounded-xl font-bold font-display tracking-wide text-sm flex items-center justify-center gap-2 cursor-pointer transition ${
                              formItemName && formLocation
                                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-98'
                                : 'bg-zinc-900 text-zinc-600 border border-zinc-850 cursor-not-allowed'
                            }`}
                          >
                            {isSubmitting ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Mengamankan Laporan...</span>
                              </>
                            ) : (
                              <span>Laporkan Barang Temuan</span>
                            )}
                          </button>
                        </div>

                        {/* Help prompt about automatic timestamp */}
                        <p className="text-[9px] text-slate-500 text-center font-medium font-mono leading-relaxed mt-1">
                          Sistem otomatis merekam waktu sekarang ({new Date().toISOString().replace('T', ' ').substring(0, 19)}) dari browser. Anda tidak perlu menginputnya secara manual.
                        </p>
                      </form>
                    </div>

                    {/* SUBMISSION SENSATIONAL POPUP OVERLAY */}
                    <AnimatePresence>
                      {submissionSuccess && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-x-4 top-20 bg-slate-900 border border-emerald-500 rounded-3xl p-5 shadow-2xl z-50 text-center flex flex-col items-center"
                        >
                          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-400/20 mb-3 text-2xl">
                            ✓
                          </div>
                          <h4 className="font-display font-bold text-base text-white">Laporan Terkirim Instan!</h4>
                          <p className="text-[11px] text-slate-400 mt-1 mx-2">
                            Laporan Berhasil disimpan ke basis data kampus sebagai barang <strong>Tersedia</strong>.
                          </p>

                          {lastReportedItem && (
                            <div className="bg-slate-950 p-2.5 rounded-xl border border-zinc-900 w-full mt-3 text-left">
                              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">BARANG DIARSIP:</span>
                              <span className="text-xs text-white block mt-0.5 font-bold truncate">📦 {lastReportedItem.item_name}</span>
                              <span className="text-[10px] text-slate-400 block mt-1 leading-none text-amber-400">📍 Di: {lastReportedItem.found_location}</span>
                            </div>
                          )}

                          <button
                            onClick={resetReportForm}
                            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold p-2.5 rounded-xl text-xs mt-4 transition cursor-pointer"
                          >
                            Tutup & Kembali Ke Beranda
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* 4. MAHASISWA AUTH LOGIN SCREEN */}
                {phoneScreen === 'student_auth' && (
                  <motion.div 
                    key="student_auth"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between p-6 bg-slate-950 text-slate-100"
                  >
                    <div>
                      {/* Top back */}
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition py-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kanal Beranda</span>
                      </button>

                      <div className="my-8 text-center">
                        <div className="w-12 h-12 bg-slate-900 text-amber-400 rounded-xl flex items-center justify-center border border-slate-800 mx-auto text-lg mb-2">
                          🎓
                        </div>
                        <h3 className="font-display font-bold text-lg text-white">Login Mahasiswa</h3>
                        <p className="text-xs text-slate-400 mt-1 max-w-[220px] mx-auto">
                          Wajib menggunakan akun email resmi dari kampus (.ac.id atau .edu)
                        </p>
                      </div>

                      {/* Credentials Input */}
                      <form onSubmit={handleStudentLogin} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">EMAIL KAMPUS</label>
                          <input 
                            type="email"
                            required
                            placeholder="budi@student.unisba.ac.id"
                            value={studentEmail}
                            onChange={(e) => setStudentEmail(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400 text-sm p-3 rounded-xl text-white outline-none transition font-sans"
                          />
                          <p className="text-[10px] text-zinc-500 mt-1 leading-normal font-mono">
                            Contoh pengujian: <span className="text-amber-400">mahasiswa@unisba.ac.id</span> atau <span className="text-amber-400">budi@student.ui.ac.id</span>
                          </p>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">KATA SANDI</label>
                          <input 
                            type="password"
                            required
                            placeholder="••••••••"
                            defaultValue="passwordstudent"
                            className="w-full bg-slate-900 border border-slate-800 focus:border-amber-400 text-sm p-3 rounded-xl text-white outline-none transition"
                          />
                        </div>

                        {studentEmailError && (
                          <div className="p-3 rounded-xl bg-red-400/10 border border-red-500/20 text-[11px] text-red-400 flex items-start gap-2 leading-relaxed">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{studentEmailError}</span>
                          </div>
                        )}

                        <button 
                          type="submit"
                          className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold p-3.5 rounded-xl text-sm transition font-display uppercase tracking-wider"
                        >
                          Masuk Ke Feed Penemuan
                        </button>
                      </form>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800/60 text-[10px] text-slate-400 leading-normal flex items-start gap-2">
                      <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>
                        Sistem otentikasi menggunakan filter regular expression pada server backend PHP (Laravel 12 Middleware) untuk menjamin validitas kepemilikan.
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* 5. LOCKET-STYLE ULTRA CLEAN STUDENT FEED */}
                {phoneScreen === 'student_feed' && (
                  <motion.div 
                    key="student_feed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-black text-slate-100"
                  >
                    {/* Sticky Feed Header */}
                    <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex items-center gap-3.5 z-30">
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 transition shrink-0"
                        title="Kembali ke Beranda"
                      >
                        <ArrowLeft className="w-4 h-4 text-white" />
                      </button>
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
                          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">L&F LOCKET GRID</span>
                        </div>
                        <h4 className="font-display font-extrabold text-base text-white tracking-tight -mt-0.5">Barang Temuan</h4>
                      </div>

                      {/* Logout option or user initials */}
                      <div className="flex items-center gap-2">
                        <div 
                          title={`Logged in as ${studentName} (${studentEmail})`}
                          className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shadow"
                        >
                          {studentName.charAt(0)}
                        </div>
                        <button 
                          onClick={() => {
                            setIsStudentLoggedIn(false);
                            setPhoneScreen('landing');
                          }}
                          className="text-[10px] bg-slate-900 text-slate-400 hover:text-white px-2 py-1 rounded-md"
                        >
                          Selesai
                        </button>
                      </div>
                    </div>

                    {/* Integrated dynamic filters bar inside smartphone screen */}
                    <div className="bg-zinc-900/90 p-3 border-b border-zinc-950 flex flex-col gap-2 z-20">
                      
                      {/* Search items bar */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text"
                          placeholder="Cari dompet, jaket, dll..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-black border border-zinc-800 hover:border-zinc-700 text-xs text-white p-2 pl-8 rounded-lg outline-none transition"
                        />
                        {searchQuery && (
                          <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Dropdown Filters (Pos Satpam, Kategori & Date) */}
                      <div className="grid grid-cols-3 gap-1 text-[9px]">
                        
                        {/* Pos dropdown */}
                        <select
                          value={filterPost}
                          onChange={(e) => setFilterPost(e.target.value)}
                          className="bg-black border border-zinc-800 text-zinc-400 text-[9px] p-1.5 rounded outline-none cursor-pointer truncate"
                        >
                          <option value="all">Semua Pos</option>
                          <option value="1">Pos Gerbang</option>
                          <option value="2">Pos Parkir</option>
                        </select>

                        {/* Category filter dropdown */}
                        <select
                          value={filterCategory}
                          onChange={(e) => setFilterCategory(e.target.value)}
                          className="bg-black border border-zinc-800 text-zinc-400 text-[9px] p-1.5 rounded outline-none cursor-pointer truncate"
                        >
                          <option value="all">Semua Jenis</option>
                          <option value="Elektronik">Elektronik</option>
                          <option value="Pakaian">Pakaian</option>
                          <option value="Aksesoris">Aksesoris</option>
                          <option value="Dokumen/Kartu">Dokumen/Kartu</option>
                          <option value="Lain-lain">Lain-lain</option>
                        </select>

                        {/* Date Picker */}
                        <input 
                          type="date"
                          value={filterDate}
                          onChange={(e) => setFilterDate(e.target.value)}
                          className="bg-black border border-zinc-800 text-zinc-400 text-[9px] p-1.5 rounded outline-none cursor-pointer"
                        />
                      </div>

                      {filterDate && (
                        <div className="flex items-center justify-between text-[8px] uppercase tracking-wider text-amber-400 bg-amber-500/5 px-2 py-1 rounded border border-amber-500/10 -mt-0.5">
                          <span>Filter Tanggal Aktif: {filterDate}</span>
                          <button onClick={() => setFilterDate('')} className="font-bold underline text-[9px]">Hapus</button>
                        </div>
                      )}
                    </div>

                    {/* VERTICAL FEED CONTAINER */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-5" style={{ backgroundColor: '#09090b' }}>
                      
                      {filteredStudentFeedItems.length > 0 ? (
                        filteredStudentFeedItems.map((item) => (
                          <motion.div 
                            key={item.id}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="bg-zinc-900 rounded-[28px] overflow-hidden border border-zinc-850 shadow-2xl flex flex-col group cursor-pointer hover:border-zinc-750 transition"
                            onClick={() => {
                              setViewingItem(item);
                              setPhoneScreen('student_detail');
                            }}
                          >
                            {/* Focus Image Card Area (Locket Style) */}
                            <div className="relative aspect-square w-full bg-zinc-950 overflow-hidden">
                              <img 
                                src={item.photo} 
                                referrerPolicy="no-referrer"
                                alt={item.item_name} 
                                className="w-full h-full object-cover transform hover:scale-105 transition duration-550" 
                              />
                              
                              {/* Relative Time overlay Badge */}
                              <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 flex items-center gap-1.5 max-w-[55%]">
                                <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                                <span className="text-[10px] font-mono font-medium text-slate-100 truncate">
                                  {getRelativeTimeInIndonesian(item.found_at)}
                                </span>
                              </div>

                              {/* Category Overlay Badge */}
                              {item.category && (
                                <div className="absolute top-3 right-3 bg-amber-500/90 text-slate-950 font-black text-[9px] px-2.5 py-1 rounded-full border border-amber-400 shadow uppercase tracking-wide">
                                  {item.category}
                                </div>
                              )}

                              {/* Target Safe Location Marker */}
                              <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 flex items-center gap-1 max-w-[90%]">
                                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                <span className="text-[10px] font-medium text-slate-200 truncate">
                                  {item.found_location}
                                </span>
                              </div>
                            </div>

                            {/* Brief Info Row */}
                            <div className="p-4 flex flex-col justify-between">
                              <div>
                                <h5 className="font-display font-bold text-sm text-white leading-snug truncate">
                                  {item.item_name}
                                </h5>
                                <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">
                                  {item.description}
                                </p>
                              </div>

                              {/* Footer Pos Penitipan */}
                              <div className="border-t border-zinc-850/60 mt-3 pt-3 flex items-center justify-between text-[10px] text-slate-400">
                                <span className="text-[9px] uppercase tracking-wider font-semibold text-zinc-500">TITIP DI POS:</span>
                                <span className="text-amber-400 font-bold truncate max-w-[130px]" title={item.security_post_id === 1 ? 'Gerbang Utama' : 'Parkiran'}>
                                  {item.security_post_id === 1 ? '📌 Depan Gerbang' : '📌 Gedung Parkir'}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500 h-64">
                          <div className="text-3xl mb-1.5">🔍</div>
                          <span className="text-xs font-bold text-slate-300">Tidak Ada Laporan</span>
                          <p className="text-[10px] mt-1 max-w-[170px]">
                            Tidak ada barang temuan yang bersesuaian dengan query Anda saat ini.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Bottom stats layout */}
                    <div className="bg-zinc-950 p-2.5 text-center text-[10px] text-slate-500 font-semibold border-t border-zinc-900">
                      Total: {filteredStudentFeedItems.length} Barang Tersedia di Kampus
                    </div>
                  </motion.div>
                )}

                {/* 6. INDIVIDUAL DETAIL MODAL VIEW (LOCKET-STYLE EXPANDED) */}
                {phoneScreen === 'student_detail' && viewingItem && (
                  <motion.div 
                    key="student_detail"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-zinc-950 text-slate-100 p-4 overflow-y-auto dark-scroll"
                  >
                    <div>
                      {/* Navigation return */}
                      <button 
                        onClick={() => {
                          setViewingItem(null);
                          setPhoneScreen('student_feed');
                        }}
                        className="flex items-center gap-1.5 text-xs text-amber-500 font-semibold py-1 mb-4"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kanal Feed</span>
                      </button>

                      <div className="rounded-2xl overflow-hidden border border-zinc-800 shadow-xl max-h-56 relative bg-zinc-900">
                        <img src={viewingItem.photo} referrerPolicy="no-referrer" alt={viewingItem.item_name} className="w-full h-full object-cover" />
                        
                        {/* Secure Verification */}
                        <div className="absolute top-2.5 right-2.5 bg-emerald-500 text-slate-950 font-bold text-[9px] px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>TERSEDIA</span>
                        </div>
                      </div>

                      <div className="space-y-4 mt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">NAMA BARANG</span>
                            <h4 className="font-display font-extrabold text-base text-white mt-0.5 leading-snug break-words">{viewingItem.item_name}</h4>
                          </div>
                          {viewingItem.category && (
                            <div className="shrink-0 text-right">
                              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">KATEGORI</span>
                              <span className="inline-block mt-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                {viewingItem.category}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Location found details */}
                        <div className="grid grid-cols-2 gap-3 bg-zinc-900/50 p-3 rounded-xl border border-zinc-900">
                          <div>
                            <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block">LOKASI PENEMUAN</span>
                            <span className="text-xs text-slate-200 block font-semibold mt-0.5 truncate">{viewingItem.found_location}</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block">WAKTU DITEMUKAN</span>
                            <span className="text-xs text-amber-400 block font-semibold mt-0.5 truncate">{new Date(viewingItem.found_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour:'numeric', minute:'numeric'})}</span>
                          </div>
                        </div>

                        {/* Longer Description block */}
                        <div>
                          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">DESKRIPSI FISIK & CIRI</span>
                          <p className="text-xs text-zinc-300 mt-1 bg-zinc-900/40 p-3 rounded-xl border border-zinc-900 leading-relaxed font-sans">
                            {viewingItem.description}
                          </p>
                        </div>

                        {/* Crucial: Di mana barang disimpan? */}
                        <div className="bg-amber-500/10 border-2 border-amber-500/30 p-4 rounded-2xl flex items-start gap-3">
                          <div className="bg-amber-500 text-slate-950 p-2 rounded-xl text-xs font-bold font-mono">
                            POS
                          </div>
                          <div>
                            <span className="text-[9px] font-mono text-amber-400 uppercase tracking-widest block font-bold leading-none">POS PENJEMPUTAN BARANG:</span>
                            <span className="text-sm font-bold block text-white mt-1 leading-snug">
                              {viewingItem.security_post_id === 1 ? "Satpam Depan Gerbang Utama" : "Satpam Dekat Gedung Parkir"}
                            </span>
                            <p className="text-[10px] text-zinc-400 mt-1 leading-normal">
                              Silakan temui petugas Satpam jaga di pos tersebut, sebutkan nama barang, dan tunjukkan kartu identitas mahasiswa Anda untuk verifikasi pencocokan.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button 
                        onClick={() => {
                          setViewingItem(null);
                          setPhoneScreen('student_feed');
                        }}
                        className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition uppercase tracking-wider"
                      >
                        Kembali Ke Feed
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* 7. SATPAM LOGIN AUTH SCREEN (ADMINISTRATIVE ACCESS FOR FILAMENT) */}
                {phoneScreen === 'satpam_auth' && (
                  <motion.div 
                    key="satpam_auth"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between p-6 bg-zinc-950 text-slate-100"
                  >
                    <div>
                      {/* Top back */}
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition py-1"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Kanal Beranda</span>
                      </button>

                      <div className="my-8 text-center">
                        <div className="w-12 h-12 bg-zinc-900 text-rose-500 rounded-xl flex items-center justify-center border border-zinc-800 mx-auto text-lg mb-2 shadow-2xl">
                          🛡️
                        </div>
                        <h3 className="font-display font-bold text-lg text-white">Filament Admin Security login</h3>
                        <p className="text-[11px] text-slate-400 mt-1 font-mono">
                          GUARD: AUTH_SATPAM_ADMIN_SESSION
                        </p>
                      </div>

                      <form onSubmit={handleSatpamLogin} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">EMAIL PETUGAS (EMAIL ADMIN)</label>
                          <input 
                            type="email"
                            required
                            placeholder="satpam@kampus.ac.id"
                            value={satpamEmail}
                            onChange={(e) => setSatpamEmail(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-rose-500 text-sm p-3 rounded-xl text-white outline-none transition font-sans"
                          />
                          <p className="text-[9px] text-zinc-500 mt-1 font-mono">
                            Username default: <span className="text-white">satpam@kampus.ac.id</span>
                          </p>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1 font-mono">PASSWORD</label>
                          <input 
                            type="password"
                            required
                            placeholder="satpampassing"
                            value={satpamPassword}
                            onChange={(e) => setSatpamPassword(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-rose-500 text-sm p-3 rounded-xl text-white outline-none transition"
                          />
                          <p className="text-[9px] text-zinc-500 mt-1 font-mono">
                            Sandi default: <span className="text-white">satpampassing</span>
                          </p>
                        </div>

                        {satpamError && (
                          <div className="p-3 rounded-xl bg-red-400/10 border border-red-500/20 text-[10px] text-red-400 font-mono">
                            {satpamError}
                          </div>
                        )}

                        <button 
                          type="submit"
                          className="w-full bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold p-3.5 rounded-xl text-xs transition uppercase tracking-widest font-mono"
                        >
                          KONSOL MASUK FILAMENT
                        </button>
                      </form>
                    </div>

                    <p className="text-[9px] text-center text-zinc-500 leading-normal font-medium">
                      Filament Admin Panel diotentikasi secara independen oleh Laravel Fortify Guard di database demi keamanan arsip digital.
                    </p>
                  </motion.div>
                )}

                {/* 8. SIMULATED FILAMENT ADMIN PANEL FOR SATPAM OR ASSISTANT */}
                {phoneScreen === 'satpam_dashboard' && (
                  <motion.div 
                    key="satpam_dashboard"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-slate-900 text-slate-100"
                  >
                    {/* Filament Small Panel Header */}
                    <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center gap-2.5 z-30">
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="p-1.5 rounded-full bg-slate-900 hover:bg-slate-800 transition shrink-0"
                        title="Kembali ke Beranda"
                      >
                        <ArrowLeft className="w-4 h-4 text-white" />
                      </button>
                      
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                          <span className="text-[9px] font-mono text-slate-400 font-bold">FILAMENT CONSOLE V3</span>
                        </div>
                        <span className="text-xs font-bold text-white block mt-0.5 truncate">SATPAM_GUARD_SESSION</span>
                      </div>

                      <button 
                        onClick={() => {
                          setIsSatpamLoggedIn(false);
                          setPhoneScreen('landing');
                        }}
                        className="text-[9px] bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-2 py-1 rounded-md transition shrink-0"
                      >
                        LOGOUT
                      </button>
                    </div>

                    {/* Integrated Filament Tabs & Counters */}
                    <div className="bg-slate-950/40 p-3 border-b border-slate-950 flex flex-col gap-2">
                      
                      {/* Statistical Counters Grid */}
                      <div className="grid grid-cols-3 gap-1 px-0.5">
                        <div className="bg-slate-950/90 p-1.5 rounded-lg border border-slate-800 text-center">
                          <span className="text-[8px] text-slate-430 text-[8px] uppercase font-bold block leading-none">DIARSIP/TOT</span>
                          <span className="text-xs text-slate-100 font-bold block mt-1">{stats.total}</span>
                        </div>
                        <div className="bg-slate-950/90 p-1.5 rounded-lg border border-slate-800 text-center">
                          <span className="text-[8px] text-emerald-430 text-[8px] uppercase font-bold block leading-none text-emerald-400">AKTIF</span>
                          <span className="text-xs text-emerald-450 font-bold block mt-1 text-emerald-400">{stats.tersedia}</span>
                        </div>
                        <div className="bg-indigo-950/30 p-1.5 rounded-lg border border-indigo-950/60 text-center">
                          <span className="text-[8px] text-indigo-430 text-[8px] uppercase font-bold block leading-none text-indigo-455">AMBIL</span>
                          <span className="text-xs text-indigo-455 font-bold block mt-1 text-indigo-400">{stats.diambil}</span>
                        </div>
                      </div>

                      {/* Filter category tabs */}
                      <div className="grid grid-cols-3 gap-1 text-[9px]">
                        <button 
                          onClick={() => setFilamentFilterStatus('semua')}
                          className={`py-1 rounded font-bold transition font-mono ${filamentFilterStatus === 'semua' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                        >
                          SEMUA
                        </button>
                        <button 
                          onClick={() => setFilamentFilterStatus('tersedia')}
                          className={`py-1 rounded font-bold transition font-mono ${filamentFilterStatus === 'tersedia' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                        >
                          TERSEDIA
                        </button>
                        <button 
                          onClick={() => setFilamentFilterStatus('sudah_diambil')}
                          className={`py-1 rounded font-bold transition font-mono ${filamentFilterStatus === 'sudah_diambil' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                        >
                          DIAMBIL
                        </button>
                      </div>

                      {/* Fast create item trigger */}
                      <button
                        onClick={() => setIsAdminAdding(!isAdminAdding)}
                        className="w-full bg-slate-850 hover:bg-slate-800 py-1.5 rounded border border-slate-750 text-[10px] text-slate-300 font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {isAdminAdding ? "Batal Tambah" : "➕ Tambah Record Manual"}
                      </button>
                    </div>

                    {/* TABLE BODY DISPLAY */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 dark-scroll pb-5">
                      
                      {/* ADMIN ADD FORM REVEALED */}
                      {isAdminAdding && (
                        <form onSubmit={handleAdminCreateItem} className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 space-y-2.5">
                          <span className="text-[9px] font-mono text-amber-400 font-bold block uppercase tracking-wider">ENTRI DATA BARU (SATPAM)</span>
                          
                          <input 
                            name="admin_name"
                            required
                            type="text"
                            placeholder="Nama barang..."
                            className="w-full bg-slate-900 border border-slate-800 text-[11px] p-2 rounded text-white outline-none focus:border-amber-400"
                          />
                          
                          <input 
                            name="admin_location"
                            required
                            type="text"
                            placeholder="Lokasi penemuan..."
                            className="w-full bg-slate-900 border border-slate-800 text-[11px] p-2 rounded text-white outline-none focus:border-amber-400"
                          />

                          <input 
                            name="admin_desc"
                            type="text"
                            placeholder="Ciri fisik tambahan..."
                            className="w-full bg-slate-900 border border-slate-800 text-[11px] p-2 rounded text-white outline-none focus:border-amber-400"
                          />

                          <div className="grid grid-cols-2 gap-1.5">
                            <select 
                              name="admin_post" 
                              className="bg-slate-900 border border-slate-800 text-[10px] p-2 rounded outline-none text-slate-300"
                            >
                              <option value="1">Pos Gerbang</option>
                              <option value="2">Pos Parkiran</option>
                            </select>

                            <select 
                              name="admin_photo"
                              className="bg-slate-900 border border-slate-800 text-[10px] p-2 rounded outline-none text-slate-300"
                            >
                              {PRESET_MOCK_PHOTOS.map((ph, i) => (
                                <option key={i} value={ph.url}>{ph.name}</option>
                              ))}
                            </select>
                          </div>

                          <button 
                            type="submit"
                            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-1.5 rounded text-[10px] transition uppercase tracking-wider cursor-pointer"
                          >
                            Simpan Ke Database
                          </button>
                        </form>
                      )}

                      {/* Database list rows */}
                      {items
                        .filter(itm => filamentFilterStatus === 'semua' || itm.status === filamentFilterStatus)
                        .map(itm => (
                          <div 
                            key={itm.id}
                            className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-start gap-2.5 transition"
                          >
                            <img src={itm.photo} referrerPolicy="no-referrer" alt="" className="w-12 h-12 rounded object-cover border border-slate-800 shrink-0" />
                            
                            <div className="flex-grow min-w-0">
                              <div className="flex items-start justify-between">
                                <h6 className="text-[11px] font-bold text-white leading-tight truncate pr-1">{itm.item_name}</h6>
                                
                                {/* DB Status Toggle Button (Crucial Course Requirement) */}
                                <button
                                  onClick={() => handleToggleStatus(itm.id)}
                                  className={`px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wider font-extrabold uppercase shrink-0 ${
                                    itm.status === 'tersedia' 
                                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                      : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                  }`}
                                  title="Ganti status barang"
                                >
                                  {itm.status === 'tersedia' ? 'Tersedia' : 'Diambil'}
                                </button>
                              </div>

                              <p className="text-[9px] text-slate-400 truncate mt-0.5">📍 {itm.found_location}</p>
                              
                              <div className="flex items-center justify-between text-[8px] text-slate-500 mt-2 pt-1 border-t border-slate-900">
                                <span>Pos: {itm.security_post_id}</span>
                                <div className="flex items-center gap-1.5">
                                  {/* Delete directly */}
                                  <button 
                                    onClick={() => handleDeleteItem(itm.id)} 
                                    className="text-rose-400 hover:text-rose-300 underline font-bold"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                      ))}

                      {items.filter(itm => filamentFilterStatus === 'semua' || itm.status === filamentFilterStatus).length === 0 && (
                        <p className="text-center text-xs text-slate-500 py-6">Hasil nihil untuk kategori ini.</p>
                      )}
                    </div>

                    {/* Footer hint */}
                    <div className="bg-slate-950 p-2.5 text-center text-[9px] text-slate-400 border-t border-slate-800 font-mono">
                      Filament V3 • ORM Database Active Sync
                    </div>

                    {/* Custom Modal Confirmation for Delete (Works in iframe Sandbox!) */}
                    <AnimatePresence>
                      {deletingItemId !== null && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 rounded-3xl"
                        >
                          <motion.div 
                            initial={{ scale: 0.9, y: 15 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 15 }}
                            className="w-full max-w-[240px] bg-slate-950 border border-rose-500/30 rounded-2xl p-4 shadow-2xl text-center"
                          >
                            <div className="w-10 h-10 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-3 border border-rose-500/20">
                              <AlertCircle className="w-5 h-5 text-rose-400" />
                            </div>
                            
                            <h4 className="text-white font-extrabold text-xs">Hapus Laporan?</h4>
                            <p className="text-slate-400 text-[10px] mt-1.5 leading-relaxed">
                              Apakah Anda yakin ingin menghapus data laporan ini secara permanen dari basis data?
                            </p>

                            <div className="grid grid-cols-2 gap-2 mt-4 text-[10px]">
                              <button
                                type="button"
                                onClick={() => setDeletingItemId(null)}
                                className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 rounded-xl transition uppercase tracking-wider cursor-pointer border border-slate-800"
                              >
                                Batal
                              </button>
                              
                              <button
                                type="button"
                                onClick={confirmDelete}
                                className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 rounded-xl transition uppercase tracking-wider cursor-pointer shadow-lg shadow-rose-950/20"
                              >
                                Hapus
                              </button>
                            </div>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Simulated physical Android Home / Navigation button */}
            <div className="w-full pt-2.5 pb-1 flex justify-center">
              <button 
                onClick={() => {
                  stopCameraStream();
                  setCameraActive(false);
                  setPhoneScreen('landing');
                }}
                className="w-10 h-10 rounded-full bg-slate-900 hover:bg-slate-800 active:scale-95 transition border border-slate-800 shadow-inner flex items-center justify-center cursor-pointer text-slate-400 text-xs font-bold"
                title="Sistem Beranda Utama"
              >
                ●
              </button>
            </div>
            
          </div>
        </div>

        {/* RIGHT WORKSPACE: LARAVEL 12 + FILAMENT ARCHITECTURE SPECIFICATION & COPIER */}
        <div className="flex-grow flex flex-col bg-white rounded-3xl shadow-md border border-slate-200 overflow-hidden min-w-[325px]">
          
          {/* Header specification pane title */}
          <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileCode className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <h3 className="font-display font-medium text-base text-white tracking-tight">Dokumen Rujukan & Ekspor Kode</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Semua file siap-salin untuk tugas akhir Basis Data & Web Programming</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0"></span>
              <span className="text-[11px] font-mono tracking-wider font-semibold text-slate-300">LARAVEL 12 & FILAMENT V3</span>
            </div>
          </div>

          {/* Navigation documentation Category Tabs */}
          <div className="bg-slate-950 px-4 py-2 border-b border-slate-850 flex flex-wrap gap-1">
            <button
              onClick={() => {
                setSpecsActiveTab('analysis');
                setIsCopiedText(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                specsActiveTab === 'analysis' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Analisis & Database ERD
            </button>

            <button
              onClick={() => {
                setSpecsActiveTab('laravel_code');
                setIsCopiedText(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                specsActiveTab === 'laravel_code' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Rancangan Laravel Code ({LARAVEL_CODE_SNIPPETS.length} File)
            </button>

            <button
              onClick={() => {
                setSpecsActiveTab('auth_pwa');
                setIsCopiedText(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                specsActiveTab === 'auth_pwa' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Arah Autentikasi & PWA
            </button>

            <button
              onClick={() => {
                setSpecsActiveTab('deployment');
                setIsCopiedText(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                specsActiveTab === 'deployment' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Panduan Deploy Server
            </button>
          </div>

          {/* DOCUMENTATION PANEL CONTENT VIEWPORT */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[640px] dark-scroll" style={{ scrollbarWidth: 'thin' }}>
            
            {/* TAB CONTENT: ANALYSIS, USECASE & ERD */}
            {specsActiveTab === 'analysis' && (
              <div className="space-y-6">
                
                {/* System analysis title */}
                <div>
                  <h4 className="font-display font-semibold text-lg text-slate-900 border-b-2 border-slate-100 pb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span>{SYSTEM_ANALYSIS.title}</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {SYSTEM_ANALYSIS.points.map((cat, idx) => (
                      <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-sm leading-normal">
                        <h5 className="font-bold text-xs uppercase tracking-wider text-slate-600 mb-2">{cat.category}</h5>
                        <ul className="space-y-2">
                          {cat.items.map((item, idy) => (
                            <li key={idy} className="text-xs text-slate-700 flex items-start gap-1.5">
                              <span className="text-amber-500 font-bold leading-none shrink-0">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* UML Diagrams Area */}
                <div className="space-y-4">
                  
                  <div>
                    <h5 className="font-display font-medium text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">USE CASE MODEL DIAGRAM</h5>
                    <pre className="bg-slate-950 text-slate-300 p-4 rounded-2xl text-[10px] font-mono leading-relaxed overflow-x-auto border border-slate-900 font-medium">
                      {DIAGRAMS.useCase}
                    </pre>
                  </div>

                  <div>
                    <h5 className="font-display font-medium text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">ACTIVITY DIAGRAM</h5>
                    <pre className="bg-slate-950 text-slate-300 p-4 rounded-2xl text-[10px] font-mono leading-relaxed overflow-x-auto border border-slate-900 font-medium">
                      {DIAGRAMS.activity}
                    </pre>
                  </div>

                  <div>
                    <h5 className="font-display font-medium text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">ENTITAS DATABASE RELATION (ERD)</h5>
                    <pre className="bg-slate-950 text-slate-300 p-4 rounded-2xl text-[10px] font-mono leading-relaxed overflow-x-auto border border-slate-900 font-medium">
                      {DIAGRAMS.erd}
                    </pre>
                  </div>
                </div>

              </div>
            )}

            {/* TAB CONTENT: LARAVEL 12 CODE FILES EXPOTATION */}
            {specsActiveTab === 'laravel_code' && (
              <div className="space-y-6">
                
                <div className="bg-amber-500/5 p-4 rounded-2xl border border-amber-500/10 flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="leading-normal">
                    <span className="font-bold text-xs text-slate-900 block">Kompabilitas Laravel 12 & PHP 8.2+:</span>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Seluruh cuplikan file di bawah ini dirancang mengikuti panduan pengembangan web PHP modern lengkap dengan relasi Eloquent yang optimal. Anda dapat mengklasifikasikan kode ini langsung ke rancangan folder Anda.
                    </p>
                  </div>
                </div>

                {/* Listing elements */}
                <div className="space-y-4">
                  {LARAVEL_CODE_SNIPPETS.map((snippet, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                      
                      {/* Sub-Header bar for code view */}
                      <div className="bg-slate-900 px-4 py-3 flex items-center justify-between gap-4 text-white">
                        <div className="leading-snug min-w-0">
                          <span className="text-[9px] font-mono text-amber-400 font-bold block uppercase tracking-wier">{snippet.title}</span>
                          <span className="text-xs text-slate-300 font-medium block truncate font-mono mt-0.5">{snippet.filename}</span>
                        </div>

                        {/* Copy Code button */}
                        <button
                          onClick={() => carryCopyText(snippet.code, idx)}
                          className="bg-slate-800 hover:bg-slate-750 text-slate-200 px-3 py-1.5 rounded-lg text-xs leading-none flex items-center gap-1.5 transition whitespace-nowrap"
                        >
                          {copiedSnippetIndex === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                              <span>Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>Salin Kode</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Code container area */}
                      <div className="relative">
                        <pre className="bg-slate-950 text-slate-100 p-4 text-[11px] font-mono overflow-x-auto leading-relaxed max-h-[380px]">
                          {snippet.code}
                        </pre>
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB CONTENT: AUTH FLOW & PWAS */}
            {specsActiveTab === 'auth_pwa' && (
              <div className="space-y-6">
                
                {/* Directory Architecture */}
                <div>
                  <h4 className="font-display font-semibold text-lg text-slate-900 border-b-2 border-slate-100 pb-2 flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-indigo-500" />
                    <span>Rancangan Struktur Folder Project</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-1.5">
                    Struktur direktori Laravel 12 sesudah ditambahkan Filament Resource dan PWA:
                  </p>
                  <pre className="bg-slate-950 text-slate-300 p-4 rounded-2xl text-[11px] font-mono leading-relaxed overflow-x-auto border border-slate-900 mt-3 font-medium">
                    {DIRECTORY_STRUCTURE}
                  </pre>
                </div>

                {/* Authentication flows diagram */}
                <div>
                  <h4 className="font-display font-semibold text-lg text-slate-900 border-b-2 border-slate-100 pb-2 flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-amber-500" />
                    <span>Alur Autentikasi Pengguna</span>
                  </h4>
                  <pre className="bg-slate-950 text-slate-300 p-4 rounded-2xl text-[11px] font-mono leading-relaxed overflow-x-auto border border-slate-900 mt-3 font-medium">
                    {AUTH_FLOWS}
                  </pre>
                </div>

                {/* Progressive Web App guidance */}
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-sm leading-normal">
                  <h4 className="font-display font-extrabold text-base text-slate-950 flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-amber-500" />
                    <span>Progressive Web App (PWA) Configuration</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-2">
                    Agar aplikasi berbasis Laravel ini bisa diinstal layaknya aplikasi native di HP Mahasiswa, berikut konfigurasi PWA manifest yang wajib Anda tempatkan pada direktori <code className="bg-slate-100 px-1 py-0.5 rounded text-rose-500 font-mono text-[10px]">public/manifest.json</code>:
                  </p>

                  <pre className="bg-slate-900 text-slate-300 p-3 rounded-xl text-[10px] font-mono overflow-x-auto mt-3">
{`{
  "name": "Lost and Found Kampus",
  "short_name": "L&F Kampus",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#000000",
  "theme_color": "#f59e0b",
  "description": "Lost and found portal digital kampus",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/images/logo-192.png",
      "type": "image/png",
      "sizes": "192x192"
    },
    {
      "src": "/images/logo-512.png",
      "type": "image/png",
      "sizes": "512x512"
    }
  ]
}`}
                  </pre>

                  <span className="font-bold text-xs text-slate-800 block mt-4">Prinsip Kerja Service Worker (sw.js):</span>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Service worker bertugas melakukan cache prapendaftaran aset utama (HTML, CSS, dan icon) di memori internal ponsel mahasiswa saat pertama kali dibuka, sehingga web termuat secara instan ketika diakses kembali.
                  </p>
                </div>

              </div>
            )}

            {/* TAB CONTENT: DEPLOYMENT MANUALS GUIDE */}
            {specsActiveTab === 'deployment' && (
              <div className="space-y-4">
                
                <h4 className="font-display font-semibold text-lg text-slate-900 border-b-2 border-slate-100 pb-2 flex items-center gap-2 mb-3">
                  <Terminal className="w-5 h-5 text-amber-500" />
                  <span>Langkah Implementasi & Deployment Lengkap</span>
                </h4>

                <div className="space-y-4">
                  {DEPLOYMENT_STEPS.map((dep, idx) => (
                    <div key={idx} className="bg-slate-50 p-5 rounded-2xl border border-slate-100 shadow-sm leading-normal">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-5 h-5 bg-amber-500 text-slate-950 font-bold text-xs rounded-full flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h5 className="font-bold text-xs uppercase tracking-wider text-slate-700">{dep.step}</h5>
                      </div>
                      
                      <p className="text-xs text-slate-600 mt-2 mb-3">{dep.desc}</p>

                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 text-[10px] font-mono text-slate-300 leading-relaxed overflow-x-auto space-y-1">
                        {dep.commands.map((cmd, idc) => (
                          <div key={idc} className="flex">
                            <span className="text-slate-500 select-none mr-2">{cmd.startsWith('//') ? '#' : '$'}</span>
                            <span className={cmd.startsWith('//') ? 'text-slate-500 italic' : 'text-slate-100'}>{cmd}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

          </div>

          {/* Quick instructions indicator footer */}
          <div className="bg-slate-50 p-4 border-t border-slate-200 text-xs text-slate-500 leading-normal flex items-start gap-2.5">
            <HelpCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              Tip: Anda dapat langsung mencobakan program Lost & Found di emulator telepon kiri. Tambahkan barang temuan baru di sana, lalu log in sebagai Mahasiswa atau Satpam untuk membuktikan sinkronisasi langsung status database!
            </span>
          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-6 px-6 border-t border-slate-800 text-center text-xs mt-12 font-mono">
        <p className="text-slate-300">
          Dirancang sepenuhnya oleh Senior Laravel Developer, UI/UX Designer, dan System Analyst.
        </p>
        <p className="mt-1 text-slate-500">
          © 2026 Lost & Found Kampus • Teruji Berjalan Baik Pada Browser Mobile & Desktop
        </p>
      </footer>

    </div>
  );
}
