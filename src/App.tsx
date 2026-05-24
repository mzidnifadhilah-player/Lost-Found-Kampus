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
  AlertCircle,
  Bell,
  Heart,
  Home,
  Share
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
    photo: "https://down-id.img.susercontent.com/file/243796565ddf0cad24920c29c43fe922",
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
  // Mobile App Views: 'landing' | 'camera' | 'form' | 'student_auth' | 'student_feed' | 'student_detail' | 'satpam_auth' | 'satpam_dashboard' | 'student_account' | 'notifications'
  const [phoneScreen, setPhoneScreen] = useState<string>('landing');
  
  // Saved items, alerts, and navigation indicators to match Playful Minimalism UI layouts
  const [savedItemIds, setSavedItemIds] = useState<number[]>([2]); // Pre-save matching motorcycle key initially
  const [claimSuccessModal, setClaimSuccessModal] = useState<FoundItem | null>(null);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [activeClaimingProgress, setActiveClaimingProgress] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<any[]>([
    {
      id: 1,
      title: "Laporan anda divalidasi!",
      body: "Laporan tentang 'Sepatu Olahraga Specs Putih 41' siap diverifikasi oleh petugas pos.",
      time: "2 menit lalu",
      read: false,
      type: "validasi"
    },
    {
      id: 2,
      title: "Barang anda ditemukan?",
      body: "Ada dompet kulit hitam dititipkan di Pos Gerbang serupa dengan deskripsi barang anda.",
      time: "1 jam lalu",
      read: false,
      type: "cocok"
    },
    {
      id: 3,
      title: "Arsip Digital Aman",
      body: "Filament Admin Panel Laravel Fortify Guard di database selesai disinkronisasikan.",
      time: "1 hari lalu",
      read: true,
      type: "sistem"
    }
  ]);

  // Sync bottom tab selection back to view states automatically
  useEffect(() => {
    if (phoneScreen === 'landing') setActiveTab('home');
    else if (phoneScreen === 'student_feed' || phoneScreen === 'student_auth' || phoneScreen === 'student_detail') setActiveTab('search');
    else if (phoneScreen === 'camera' || phoneScreen === 'form') setActiveTab('add');
    else if (phoneScreen === 'notifications') setActiveTab('notifications');
    else if (phoneScreen === 'student_account' || phoneScreen === 'satpam_auth' || phoneScreen === 'satpam_dashboard') setActiveTab('account');
  }, [phoneScreen]);

  const toggleSaveItem = (itemId: number, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSavedItemIds(prev => 
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };
  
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
  const [cameraError, setCameraError] = useState<boolean>(false);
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
  const [detailReturnScreen, setDetailReturnScreen] = useState<string>('student_feed');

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

  // Auto-activate camera whenever we enter the camera screen
  useEffect(() => {
    if (phoneScreen === 'camera') {
      setCameraActive(true);
      setCameraError(false);
    } else {
      setCameraActive(false);
      setCameraError(false);
      stopCameraStream();
    }
  }, [phoneScreen]);

  // Handle active camera streaming
  useEffect(() => {
    if (cameraActive && phoneScreen === 'camera') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          mediaStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setCameraError(false);
        })
        .catch(err => {
          console.warn("Camera streaming not supported or blocked by frame sandbox:", err);
          setCameraActive(false);
          setCameraError(true);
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

  const showTabBar = ['landing', 'student_feed', 'student_account', 'notifications', 'student_auth'].includes(phoneScreen);

  const renderBottomNav = () => {
    return (
      <div className="absolute bottom-0 inset-x-0 h-[64px] bg-white border-t border-zinc-150 flex items-center justify-around px-2 z-40 select-none shadow-sm">
        {/* Tab 1: Beranda */}
        <button 
          onClick={() => setPhoneScreen('landing')}
          className="flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer transition-all duration-150"
        >
          <div className={`p-1.5 rounded-xl transition-all duration-150 ${phoneScreen === 'landing' ? 'bg-[#4ECA78]/15 text-[#4ECA78]' : 'text-zinc-400 hover:text-zinc-700'}`}>
            <Home className="w-5 h-5 stroke-[2.3]" />
          </div>
          <span className={`text-[8.5px] font-bold mt-0.5 tracking-tight ${phoneScreen === 'landing' ? 'text-[#4ECA78]' : 'text-zinc-400'}`}>Beranda</span>
        </button>

        {/* Tab 2: Cari */}
        <button 
          onClick={() => {
            if (isStudentLoggedIn) setPhoneScreen('student_feed');
            else setPhoneScreen('student_auth');
          }}
          className="flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer transition-all duration-150"
        >
          <div className={`p-1.5 rounded-xl transition-all duration-150 ${['student_feed', 'student_auth', 'student_detail'].includes(phoneScreen) ? 'bg-[#4ECA78]/15 text-[#4ECA78]' : 'text-zinc-400 hover:text-zinc-700'}`}>
            <Search className="w-5 h-5 stroke-[2.3]" />
          </div>
          <span className={`text-[8.5px] font-bold mt-0.5 tracking-tight ${['student_feed', 'student_auth', 'student_detail'].includes(phoneScreen) ? 'text-[#4ECA78]' : 'text-zinc-400'}`}>Cari</span>
        </button>

        {/* Tab 3: Plus button */}
        <button 
          onClick={() => {
            setFormPhoto(PRESET_MOCK_PHOTOS[0].url);
            setPhoneScreen('camera');
          }}
          className="flex flex-col items-center justify-center flex-1 -mt-4 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-full bg-[#4ECA78] border border-[#4ECA78] hover:bg-[#3db866] text-white flex items-center justify-center shadow-md transition-all transform hover:-translate-y-0.5">
            <Plus className="w-6 h-6 text-white stroke-[3.2]" />
          </div>
          <span className="text-[8.5px] font-bold text-zinc-400 mt-1">Lapor</span>
        </button>

        {/* Tab 4: Notifikasi */}
        <button 
          onClick={() => setPhoneScreen('notifications')}
          className="flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer transition-all duration-150"
        >
          <div className="relative">
            <div className={`p-1.5 rounded-xl transition-all duration-150 ${phoneScreen === 'notifications' ? 'bg-[#4ECA78]/15 text-[#4ECA78]' : 'text-zinc-400 hover:text-zinc-700'}`}>
              <Bell className="w-5 h-5 stroke-[2.3]" />
            </div>
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
            )}
          </div>
          <span className={`text-[8.5px] font-bold mt-0.5 tracking-tight ${phoneScreen === 'notifications' ? 'text-[#4ECA78]' : 'text-zinc-400'}`}>Notif</span>
        </button>

        {/* Tab 5: Akun */}
        <button 
          onClick={() => setPhoneScreen('student_account')}
          className="flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer transition-all duration-150"
        >
          <div className={`p-1.5 rounded-xl transition-all duration-150 ${['student_account', 'satpam_auth', 'satpam_dashboard'].includes(phoneScreen) ? 'bg-[#4ECA78]/15 text-[#4ECA78]' : 'text-zinc-400 hover:text-zinc-700'}`}>
            <User className="w-5 h-5 stroke-[2.3]" />
          </div>
          <span className={`text-[8.5px] font-bold mt-0.5 tracking-tight ${['student_account', 'satpam_auth', 'satpam_dashboard'].includes(phoneScreen) ? 'text-[#4ECA78]' : 'text-zinc-400'}`}>Akun</span>
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111] flex flex-col font-sans transition-all duration-300">
      
      {/* GLOBAL SYSTEM APP BAR HEADER CONTAINER (PLAYFUL MINIMALIST STYLING) */}
      <header className="bg-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#111111]/10 shadow-sm z-10 select-none">
        <div className="flex items-center gap-3">
          <div className="bg-[#4ECA78]/15 text-[#4ECA78] p-2.5 rounded-xl border border-[#4ECA78]/20 flex items-center justify-center">
            <Database className="w-5 h-5 text-[#4ECA78] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl tracking-tight text-[#111111]">Lost & Found Kampus</h1>
              <span className="bg-[#4ECA78] px-2 py-0.5 rounded-lg text-[9px] font-mono font-black text-white uppercase tracking-wider">
                PWA SIMULATOR
              </span>
            </div>
            <p className="text-zinc-500 text-xs font-semibold mt-0.5">
              Proyek Akhir Basis Data & Pemrograman Web • Laravel 12 & Filament V3 Architecture Blueprint
            </p>
          </div>
        </div>

        {/* Global Monitor Indicators styled inside Soft Minimalist tags */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs font-mono font-bold">
          <div className="bg-white px-3 py-1.5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#4ECA78] animate-pulse"></span>
            <span className="text-zinc-600">SQL ENGINE:</span>
            <span className="text-zinc-900 font-bold uppercase">LIVE ({stats.tersedia} AKTIF)</span>
          </div>

          <div className="bg-zinc-50 px-3 py-1.5 rounded-xl border border-zinc-200 shadow-sm flex items-center gap-2">
            <span className="text-zinc-600">ROLE:</span>
            <span className="text-zinc-900 font-bold uppercase">
              {phoneScreen.startsWith('satpam') ? '🛡️ SATPAM (ADMIN)' : isStudentLoggedIn ? '🎓 MAHASISWA' : '👀 PENEMU (TAMU)'}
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
                setSavedItemIds([2]);
              }
            }}
            title="Reset Database Seed"
            className="bg-zinc-100 hover:bg-zinc-200 text-[#111111] px-3 py-2 rounded-xl border border-zinc-300 shadow-sm transition active:scale-95 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-zinc-600" />
          </button>
        </div>
      </header>

      {/* WORKSPACESPLIT LAYOUT: LEFT PHONE GRAPHIC, RIGHT DOCUMENTATION AND METRICS */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 max-w-7xl mx-auto w-full">
        
        {/* LEFT WORKSPACE: HIGH FIDELITY MOBILE PHONE FRAME INTERACTION */}
        <div className="w-full lg:w-[420px] shrink-0 flex flex-col items-center">
          <div className="w-full mb-3 flex items-center justify-between text-xs text-[#111111] font-black font-mono px-1">
            <div className="flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 stroke-[2.5]" />
              <span>HP SIMULATOR FRAME</span>
            </div>
            <span>Scale: 100% (Mobile Fluid)</span>
          </div>

          {/* PHYSICAL SMARTPHONE OUTER SHELL (PREMIUM MINIMALIST SHELL) */}
          <div className="relative w-full max-w-[375px] h-[780px] rounded-[36px] bg-white p-3 border-2 border-[#111111] shadow-md flex flex-col transition-all">
            
            {/* Phone Front Facing Camera Notch & Speaker Grill */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 w-28 h-5 rounded-full bg-[#111111] z-50 flex items-center justify-between px-3 ring-1 ring-[#111111] shadow-inner">
              <div className="w-2 h-2 rounded-full bg-slate-900 border border-slate-800"></div>
              <div className="w-8 h-0.5 bg-slate-900 rounded-full"></div>
            </div>

            {/* Simulated Cellular Status Bar in Playful Minimalist Layout */}
            <div className="w-full h-8 flex items-center justify-between text-[#111111] px-6 text-[10px] font-semibold tracking-wide z-40 bg-white select-none border-b border-[#111111]/10 rounded-t-2xl">
              <span className="font-mono">09:41 </span>
              <div className="flex items-center gap-2">
                <span className="text-[8px] bg-[#4ECA78]/15 text-[#4ECA78] px-1.5 py-0.5 rounded-md font-bold">5G LTE</span>
                <span className="w-4 h-2.5 border border-[#111111]/30 rounded-xs relative flex items-center p-0.5">
                  <span className="w-2 h-full bg-[#4ECA78] rounded-2xs animate-pulse"></span>
                  <span className="w-0.5 h-1 bg-[#111111]/30 -right-1 absolute rounded-r-xs"></span>
                </span>
                <span className="text-[9px] font-mono text-zinc-500">100%</span>
              </div>
            </div>

            {/* INNER APPLICATION CANVAS PANEL (WARM BG MATCHING PLAYFUL MINIMALISM STYLE) */}
            <div className={`flex-grow rounded-2xl bg-[#FCFAF2] overflow-hidden relative flex flex-col border border-[#111111]/10 select-none text-[#111111] font-sans ${showTabBar ? 'pb-[64px]' : ''}`}>
              
              <div className="flex-1 overflow-hidden relative flex flex-col">
                <AnimatePresence mode="wait">
                  
                  {/* 1. LANDING SCREEN OF INTERNAL APPLET */}
                  {phoneScreen === 'landing' && (
                    <motion.div 
                      key="landing"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute inset-0 flex flex-col justify-between p-6 overflow-y-auto text-[#111111] dark-scroll"
                    >
                      {/* Kampus Branding & Hero Title */}
                      <div className="mt-4 text-center select-none">
                        <span className="text-[10px] bg-emerald-50 text-[#4ECA78] border border-emerald-500/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-wide">
                          KAMPUS LOST & FOUND
                        </span>
                        
                        <h2 className="font-display font-black text-2.5xl mt-3 tracking-tight text-[#111111] leading-tight">
                          Eh! Kehilangan barang? 🤨
                        </h2>
                        <p className="text-zinc-500 text-xs font-semibold mt-1">
                          Cek dulu, siapa tau udah ada yang nemuin.
                        </p>
                      </div>

                      {/* Custom Vector Sticker Illustration of student seeker */}
                      <div className="relative w-44 h-44 mx-auto my-3 flex items-center justify-center bg-zinc-50/50 rounded-full border border-black/5 select-none">
                        {/* Interactive yellow sparks / star decorations */}
                        <div className="absolute top-2 right-2 text-amber-400 font-bold rotate-12 text-center select-none animate-bounce">
                          ✦
                        </div>
                        <div className="absolute bottom-2 left-2 text-rose-300 font-bold rotate-12 text-center select-none">
                          ✦
                        </div>
                        {/* Student Avatar Graphic */}
                        <div className="relative flex flex-col items-center">
                          <div className="w-24 h-24 rounded-full bg-[#E5F7EB] border border-zinc-200 flex items-center justify-center overflow-hidden shadow-sm">
                            <span className="text-5xl animate-pulse">🧑‍🎓</span>
                          </div>
                          {/* Magnifying Glass Sticker overlay */}
                          <div className="absolute -bottom-1 -right-1 w-11 h-11 bg-white rounded-full border border-zinc-200 flex items-center justify-center shadow-md">
                            <span className="text-2xl">🔍</span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Access Dual Call to Actions */}
                      <div className="flex flex-col gap-3 my-auto">
                        
                        {/* MAHASISWA BARANG OPTION: SECURE STUDENT ID CARD SIGNIN */}
                        <button
                          onClick={() => {
                            if (isStudentLoggedIn) {
                              setPhoneScreen('student_feed');
                            } else {
                              setPhoneScreen('student_auth');
                            }
                          }}
                          className="w-full bg-[#4ECA78] hover:bg-[#3db866] text-white font-bold p-3.5 rounded-2xl border border-[#4ECA78] shadow-sm active:scale-98 transition flex items-center justify-between text-left cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="bg-white/20 text-white p-2 rounded-xl">
                              <Search className="w-4 h-4 text-white stroke-[2.5]" />
                            </div>
                            <div>
                              <span className="text-[8px] uppercase tracking-wider text-white/85 block font-bold font-mono">MAHASISWA PORTAL</span>
                              <span className="text-xs font-bold block">🔍 Cari Barang Saya</span>
                            </div>
                          </div>
                          <span className="text-[8px] bg-white text-[#4ECA78] px-2 py-1 rounded-lg font-bold">Menu Feed</span>
                        </button>

                        {/* PENEMU BARANG OPTION: INSTANT NO LOGIN REQUIRED */}
                        <button
                          onClick={() => {
                            setFormPhoto(PRESET_MOCK_PHOTOS[0].url);
                            setPhoneScreen('camera');
                          }}
                          className="w-full bg-white hover:bg-zinc-50 text-[#111111] font-bold p-3.5 rounded-2xl border border-zinc-200 shadow-sm active:scale-98 transition flex items-center justify-between text-left cursor-pointer group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="bg-zinc-100 text-[#111111] p-2 rounded-xl">
                              <Camera className="w-4 h-4 text-[#111111] stroke-[2.5]" />
                            </div>
                            <div>
                              <span className="text-[8px] uppercase tracking-wider text-zinc-400 block font-bold font-mono">SISI PENEMU</span>
                              <span className="text-xs font-bold block">📸 Laporin Temuan</span>
                            </div>
                          </div>
                          <span className="text-[8px] bg-[#4ECA78]/10 text-[#4ECA78] px-2 py-1 rounded-lg font-bold">⚡ Instan</span>
                        </button>
                      </div>

                      {/* BOTTOM ACCESS LINK */}
                      <div className="border-t border-zinc-200/50 pt-3 pb-1 text-center">
                        <button
                          onClick={() => {
                            if (isSatpamLoggedIn) {
                              setPhoneScreen('satpam_dashboard');
                            } else {
                              setPhoneScreen('satpam_auth');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 text-[9px] font-bold text-zinc-400 hover:text-zinc-600 transition cursor-pointer"
                        >
                          <Shield className="w-3.5 h-3.5 text-zinc-400" />
                          <span>SATPAM PORTAL (FILAMENT ADMIN)</span>
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* 2. CAMERA VIEWFINDER SCREEN */}
                  {phoneScreen === 'camera' && (
                  <motion.div 
                    key="camera"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-[#FCFAF2] text-[#111111]"
                  >
                    {/* Header Viewfinder */}
                    <div className="p-4 flex items-center justify-between z-30 bg-white border-b border-zinc-150">
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="p-1.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer shadow-sm"
                      >
                        <ArrowLeft className="w-4 h-4 text-zinc-700" />
                      </button>
                      <span className="text-xs font-bold tracking-wide uppercase text-zinc-800">📸 POTRET BARANG TEMUAN</span>
                      <div className="w-8"></div>
                    </div>

                    {/* Viewfinder Stream Canvas Area */}
                    <div className="flex-1 relative bg-[#18181B] flex flex-col justify-center overflow-hidden">
                      {cameraActive ? (
                        <video 
                          ref={videoRef}
                          autoPlay 
                          playsInline 
                          muted 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="p-6 text-center text-white flex flex-col items-center justify-center h-full select-none">
                          <div className="w-12 h-12 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 mb-4">
                            <Camera className="w-5 h-5 animate-pulse" />
                          </div>
                          <span className="text-xs font-bold tracking-wide text-zinc-300 uppercase block">
                            {cameraError ? "Akses Kamera Terbatas" : "Mengaktifkan Kamera..."}
                          </span>
                          <p className="text-[10px] text-zinc-400 mt-2 px-6 leading-relaxed">
                            {cameraError 
                              ? "Izin kamera diblokir atau webcam tidak terdeteksi. Silakan ketuk tombol Rana bulat di bawah untuk menjepret langsung contoh gambar."
                              : "Sedang mencoba menyalakan kamera perangkat Anda..."}
                          </p>
                          {cameraError && (
                            <p className="text-[9px] text-zinc-500 mt-2 px-6">
                              Atau pilih gambar kustom Anda menggunakan tombol <strong>Pilih File</strong> di kiri bawah.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Camera View Grid Lines */}
                      <div className="absolute inset-0 pointer-events-none border border-white/5 flex flex-col justify-between">
                        <div className="h-1/3 border-b border-white/5 flex">
                          <div className="w-1/3 border-r border-white/5"></div>
                          <div className="w-1/3 border-r border-white/5"></div>
                        </div>
                        <div className="h-1/3 border-b border-white/5 flex">
                          <div className="w-1/3 border-r border-white/5"></div>
                          <div className="w-1/3 border-r border-white/5"></div>
                        </div>
                      </div>
                    </div>

                    {/* Camera Trigger Buttons Panel (Playful styling) */}
                    <div className="bg-white py-4 px-6 flex items-center justify-between z-10 border-t border-zinc-150">
                      <label className="text-[10px] font-bold text-zinc-650 bg-zinc-100 hover:bg-zinc-200 border border-zinc-250 px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap">
                        Pilih File
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              const file = e.target.files[0];
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  selectPresetPhoto(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>

                      <button
                        onClick={cameraActive ? capturePhoto : () => {
                          const randomPreset = PRESET_MOCK_PHOTOS[Math.floor(Math.random() * PRESET_MOCK_PHOTOS.length)];
                          selectPresetPhoto(randomPreset.url);
                        }}
                        className="w-14 h-14 rounded-full bg-[#4ECA78] border border-[#4ECA78] active:scale-90 hover:scale-105 transition-all flex items-center justify-center cursor-pointer shadow-md"
                        title="Ambil Foto"
                      >
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                          <div className="w-3.5 h-3.5 rounded-full bg-[#111111]"></div>
                        </div>
                      </button>

                      <div className="w-16 text-right">
                        <span className="text-[9px] bg-emerald-50 text-[#4ECA78] border border-emerald-500/10 px-2 py-0.5 rounded font-bold uppercase">10x Optic</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. REPORTING DOCUMENTATION FORM SCREEN (<10s SPEED FORM) */}
                {phoneScreen === 'form' && (
                  <motion.div 
                    key="form"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-[#FCFAF2] text-[#111111] p-5 overflow-y-auto dark-scroll"
                  >
                    <div>
                      {/* Top bar back option */}
                      <div className="flex items-center justify-between border-b border-zinc-150 pb-3 mb-4 select-none">
                        <button 
                          onClick={() => setPhoneScreen('camera')}
                          className="flex items-center gap-1 text-[11px] font-bold text-zinc-700 bg-white px-3 py-1.5 border border-zinc-200 rounded-xl shadow-sm hover:bg-zinc-50 active:scale-95 transition-all"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Ulang Foto</span>
                        </button>
                        
                        {/* Interactive Steps stepper - Playful Minimalism style */}
                        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-500/10 px-2.5 py-1 rounded-xl text-[10px] text-[#4ECA78] font-mono font-bold">
                          <Clock className="w-3.5 h-3.5 text-[#4ECA78] animate-pulse" />
                          <span>DETIK: {countdownTimer}s</span>
                        </div>
                      </div>

                      <span className="text-[10px] bg-[#4ECA78]/15 text-[#4ECA78] font-bold px-2 py-0.5 rounded-md">Step 2: Lengkapi Data</span>
                      <h3 className="font-display font-black text-xl text-[#111111] tracking-tight mt-1.5">📝 Ciri-ciri temuan</h3>
                      <p className="text-[11px] text-zinc-500 mt-0.5">Lengkapi agar pemilik asli mudah mendeteksi & mengambilnya kembali!</p>

                      {/* Photo preview selected */}
                      <div className="my-4 relative h-32 rounded-2xl overflow-hidden border border-zinc-200 shadow-sm">
                        <img src={formPhoto} referrerPolicy="no-referrer" alt="Barang" className="w-full h-full object-cover" />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent flex items-end p-2 px-3">
                          <span className="text-[9px] font-mono text-[#4ECA78] font-bold flex items-center gap-1 bg-white px-2 py-0.5 rounded-full shadow-sm leading-none select-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4ECA78] animate-ping"></span>
                            DIAMANKAN
                          </span>
                        </div>
                      </div>

                      {/* The Actual Form Inputs */}
                      <form onSubmit={handleReportSubmit} className="space-y-4 px-0.5">
                        
                        {/* 1. Nama Barang */}
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">Nama Barang</label>
                          <input 
                            type="text"
                            required
                            placeholder="Contoh: Kunci Motor Beat Hitam"
                            value={formItemName}
                            onChange={(e) => setFormItemName(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-[#111111] font-bold outline-none shadow-sm transition-all placeholder-zinc-300"
                          />
                        </div>

                        {/* Kategori Barang */}
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">Kategori Barang</label>
                          <select 
                            value={formCategory}
                            onChange={(e) => setFormCategory(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] text-xs p-3 rounded-xl text-zinc-800 font-bold outline-none shadow-sm cursor-pointer transition-all"
                          >
                            <option value="Elektronik">👾 Elektronik</option>
                            <option value="Pakaian">👕 Pakaian</option>
                            <option value="Aksesoris">🕶️ Aksesoris</option>
                            <option value="Dokumen/Kartu">🪪 Dokumen/Kartu</option>
                            <option value="Lain-lain">📦 Lain-lain</option>
                          </select>
                        </div>

                        {/* 2. Lokasi */}
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">Lokasi Ditemukan</label>
                          <input 
                            type="text"
                            required
                            placeholder="Contoh: Meja Depan Kantin lt.2"
                            value={formLocation}
                            onChange={(e) => setFormLocation(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-[#111111] font-bold outline-none shadow-sm transition-all placeholder-zinc-300"
                          />
                        </div>

                        {/* 3. Deskripsi Singkat */}
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">📝 Deskripsi Fisik</label>
                          <textarea 
                            rows={2}
                            placeholder="Contoh: Ada gantungan kucing warna merah muda..."
                            value={formDescription}
                            onChange={(e) => setFormDescription(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-[#111111] font-bold outline-none resize-none shadow-sm transition-all placeholder-zinc-300"
                          ></textarea>
                        </div>

                        {/* 4. Radio Button Penitipan Barang Pos Satpam */}
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">📍 Dititipkan di Mana?</label>
                          <div className="grid grid-cols-1 gap-2.5 mt-1">
                            {securityPosts.map((post) => {
                              const isGerbang = post.post_name.toLowerCase().includes('gerbang');
                              const shortLabel = isGerbang ? "Satpam Gerbang Utama" : "satpam deket parkiran";
                              const isSelected = formPostId === post.id;
                              
                              return (
                                <label 
                                  key={post.id} 
                                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                                    isSelected 
                                      ? 'bg-emerald-50/60 border-[#4ECA78] shadow-sm' 
                                      : 'bg-white border-zinc-200'
                                  }`}
                                >
                                  <input 
                                    type="radio"
                                    name="form_security_post"
                                    value={post.id}
                                    checked={isSelected}
                                    onChange={() => setFormPostId(post.id)}
                                    className="mt-1 w-4 h-4 cursor-pointer accent-[#4ECA78]"
                                  />
                                  <div>
                                    <span className={`text-xs block font-bold leading-none ${isSelected ? 'text-[#4ECA78]' : 'text-zinc-800'}`}>{shortLabel}</span>
                                    <span className="text-[9.5px] font-medium text-zinc-400 block mt-1">{post.post_name}</span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        {/* Submission Trigger */}
                        <div className="pt-3">
                          <button
                            type="submit"
                            disabled={isSubmitting || !formItemName || !formLocation}
                            className={`w-full p-4 rounded-xl font-bold text-xs tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-all ${
                              formItemName && formLocation
                                ? 'bg-[#4ECA78] hover:bg-[#3db866] text-white'
                                : 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                            }`}
                          >
                            {isSubmitting ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Menyimpan ke Database...</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 stroke-[2.5]" />
                                <span>KIRIM LAPORAN SEKARANG</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="text-[8.5px] text-zinc-400 text-center font-bold tracking-tight uppercase select-none font-mono">
                          WAKTU SEKARANG: {new Date().toISOString().replace('T', ' ').substring(0, 16)} (AUTO)
                        </p>
                      </form>
                    </div>
                  </motion.div>
                )}

                {/* SUBMISSION SENSATIONAL POPUP OVERLAY */}
                {phoneScreen === 'form' && (
                  <AnimatePresence>
                    {submissionSuccess && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-x-4 top-24 bg-white border border-zinc-200 rounded-3xl p-5 shadow-xl z-50 text-center flex flex-col items-center select-none"
                      >
                        <div className="w-12 h-12 bg-emerald-50 text-[#4ECA78] rounded-full flex items-center justify-center border border-emerald-500/10 mb-3 text-2xl font-black">
                          ✓
                        </div>
                        <h4 className="font-display font-bold text-base text-zinc-800">Laporan Dikirim! ⚡</h4>
                        <p className="text-[11px] text-zinc-400 mt-1 mx-2 leading-relaxed font-semibold">
                          Laporan temuan anda berhasil diarsipkan secara realtime dengan status <span className="text-[#4ECA78] font-bold">Tersedia</span>.
                        </p>

                        {lastReportedItem && (
                          <div className="bg-zinc-50 p-3.5 rounded-2xl border border-zinc-100 w-full mt-3.5 text-left">
                            <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest block font-mono">DETAIL ARSIP:</span>
                            <span className="text-xs text-zinc-800 block mt-1 font-bold truncate">📦 {lastReportedItem.item_name}</span>
                            <span className="text-[10px] text-zinc-400 block mt-1 font-semibold leading-none">📍 Dititipkan di Satpam Pos</span>
                          </div>
                        )}

                        <button
                          onClick={resetReportForm}
                          className="w-full bg-[#4ECA78] hover:bg-[#3db866] text-white font-bold py-3.5 px-4 rounded-xl text-xs mt-4 transition-all cursor-pointer shadow-sm"
                        >
                          Tutup & Kembali
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}

                {/* 4. MAHASISWA AUTH LOGIN SCREEN */}
                {phoneScreen === 'student_auth' && (
                  <motion.div 
                    key="student_auth"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between p-6 bg-[#FCFAF2] text-[#111111]"
                  >
                    <div>
                      {/* Top back */}
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-700 bg-white px-3 py-1.5 border border-zinc-200 rounded-xl shadow-sm hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer mb-2"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Ke Beranda</span>
                      </button>

                      <div className="my-6 text-center bg-white border border-zinc-200 p-5 rounded-3xl shadow-sm select-none">
                        <div className="w-11 h-11 bg-emerald-50 text-[#4ECA78] rounded-full flex items-center justify-center border border-emerald-500/10 mx-auto text-lg mb-2">
                          🎓
                        </div>
                        <h3 className="font-display font-bold text-base text-zinc-800">Login Mahasiswa</h3>
                        <p className="text-[11px] text-zinc-400 font-semibold mt-1 max-w-[210px] mx-auto leading-relaxed">
                          Gunakan akun email resmi kampus (.ac.id) untuk berinteraksi di portal.
                        </p>
                      </div>

                      {/* Credentials Input */}
                      <form onSubmit={handleStudentLogin} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">EMAIL KAMPUS</label>
                          <input 
                            type="email"
                            required
                            placeholder="budi@student.unisba.ac.id"
                            value={studentEmail}
                            onChange={(e) => setStudentEmail(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-[#111111] font-bold outline-none shadow-sm transition-all placeholder-zinc-300"
                          />
                          <p className="text-[10px] text-zinc-400 mt-1 leading-normal font-mono">
                            Contoh uji coba: <span className="bg-emerald-50 border border-emerald-500/10 px-1 rounded text-[#4ECA78] font-bold">mahasiswa@unisba.ac.id</span>
                          </p>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">KATA SANDI</label>
                          <input 
                            type="password"
                            required
                            placeholder="••••••••"
                            defaultValue="passwordstudent"
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-zinc-800 outline-none shadow-sm transition-all"
                          />
                        </div>

                        {studentEmailError && (
                          <div className="p-3 rounded-xl bg-rose-50 border border-rose-500/10 text-[10px] text-rose-500 font-bold flex items-start gap-2 leading-tight shadow-sm">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                            <span>{studentEmailError}</span>
                          </div>
                        )}

                        <button 
                          type="submit"
                          className="w-full bg-[#4ECA78] hover:bg-[#3db866] text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-all cursor-pointer shadow-sm uppercase tracking-wide"
                        >
                          Masuk Ke Feed Penemuan
                        </button>
                      </form>
                    </div>

                    <div className="bg-white p-3 border border-zinc-200 rounded-2xl text-[10px] text-zinc-400 font-semibold leading-relaxed flex items-start gap-2 shadow-sm">
                      <Info className="w-4 h-4 text-[#4ECA78] shrink-0 mt-0.5" />
                      <span>
                        Sistem diproteksi gerbang validasi regex middleware untuk menjamin kredibilitas klaim penemuan.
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
                    className="absolute inset-0 flex flex-col justify-between bg-[#FCFAF2] text-[#111111]"
                  >
                    {/* Sticky Feed Header */}
                    <div className="p-4 bg-white border-b border-zinc-150 flex items-center gap-3 z-30 select-none">
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="p-1.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:scale-95 transition-all shrink-0 cursor-pointer shadow-sm"
                        title="Kembali"
                      >
                        <ArrowLeft className="w-4 h-4 text-zinc-700" />
                      </button>
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 bg-[#4ECA78] rounded-full animate-pulse"></span>
                          <span className="text-[9px] font-bold text-zinc-400 tracking-wider uppercase">LEMANT KAMPUS FEED 👀</span>
                        </div>
                        <h4 className="font-display font-bold text-base text-zinc-800 tracking-tight -mt-0.5">Barang Temuan</h4>
                      </div>

                      {/* Logout option or user initials */}
                      <div className="flex items-center gap-1.5 select-none">
                        <div 
                          title={`Logged in as ${studentName} (${studentEmail})`}
                          className="w-7 h-7 rounded-full bg-emerald-50 text-[#4ECA78] font-bold text-[11px] flex items-center justify-center border border-emerald-500/10"
                        >
                          {studentName.charAt(0)}
                        </div>
                        <button 
                          onClick={() => {
                            setIsStudentLoggedIn(false);
                            setPhoneScreen('landing');
                          }}
                          className="text-[9px] font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-600 px-2 py-1 rounded-lg cursor-pointer transition-colors"
                        >
                          Keluar
                        </button>
                      </div>
                    </div>

                    {/* Integrated dynamic filters bar inside smartphone screen */}
                    <div className="bg-white p-3 border-b border-zinc-150 flex flex-col gap-2.5 z-20 select-none">
                      
                      {/* Search items bar */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                          type="text"
                          placeholder="Cari dompet, jas lab, kunci..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-[#FCFAF2] border border-zinc-200 text-xs text-zinc-800 font-bold p-2.5 pl-9 rounded-xl outline-none placeholder-zinc-300 focus:bg-white focus:border-[#4ECA78] transition-all"
                        />
                        {searchQuery && (
                          <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold hover:text-zinc-650 cursor-pointer">
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Dropdown Filters (Pos Satpam, Kategori & Date) */}
                      <div className="grid grid-cols-3 gap-1.5 text-[9px] font-bold">
                        
                        {/* Pos dropdown */}
                        <select
                          value={filterPost}
                          onChange={(e) => setFilterPost(e.target.value)}
                          className="bg-[#FCFAF2] border border-zinc-200 text-zinc-700 text-[9px] p-2 rounded-lg outline-none cursor-pointer truncate hover:bg-zinc-50 focus:border-[#4ECA78]"
                        >
                          <option value="all">📍 Semua Pos</option>
                          <option value="1">🚪 Pos Gerbang</option>
                          <option value="2">🚗 Pos Parkir</option>
                        </select>

                        {/* Category filter dropdown */}
                        <select
                          value={filterCategory}
                          onChange={(e) => setFilterCategory(e.target.value)}
                          className="bg-[#FCFAF2] border border-zinc-200 text-zinc-700 text-[9px] p-2 rounded-lg outline-none cursor-pointer truncate hover:bg-zinc-50 focus:border-[#4ECA78]"
                        >
                          <option value="all">📦 Semua Jenis</option>
                          <option value="Elektronik">👾 Elektronik</option>
                          <option value="Pakaian">👕 Pakaian</option>
                          <option value="Aksesoris">🕶️ Aksesoris</option>
                          <option value="Dokumen/Kartu">🪪 Dokumen</option>
                          <option value="Lain-lain">📦 Lain-lain</option>
                        </select>

                        {/* Date Picker */}
                        <input 
                          type="date"
                          value={filterDate}
                          onChange={(e) => setFilterDate(e.target.value)}
                          className="bg-[#FCFAF2] border border-zinc-200 text-zinc-700 text-[9px] p-1.5 rounded-lg outline-none cursor-pointer hover:bg-zinc-50 focus:border-[#4ECA78]"
                        />
                      </div>

                      {filterDate && (
                        <div className="flex items-center justify-between text-[8px] tracking-wide text-[#4ECA78] bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-500/10 -mt-1 select-none">
                          <span className="font-bold">Filter Tanggal: {filterDate}</span>
                          <button onClick={() => setFilterDate('')} className="font-bold underline text-[9px] cursor-pointer">Hapus</button>
                        </div>
                      )}
                    </div>

                    {/* VERTICAL FEED CONTAINER */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ backgroundColor: '#FCFAF2' }}>
                      
                      {filteredStudentFeedItems.length > 0 ? (
                        filteredStudentFeedItems.map((item) => {
                          const isBookmarked = savedItemIds.includes(item.id);
                          return (
                            <motion.div 
                              key={item.id}
                              initial={{ y: 15, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              className="bg-white rounded-2xl overflow-hidden border border-zinc-150 shadow-sm flex flex-col group cursor-pointer hover:border-zinc-300 transition-all duration-200 relative"
                              onClick={() => {
                                setViewingItem(item);
                                setPhoneScreen('student_detail');
                              }}
                            >
                              {/* Focus Image Card Area (Locket Style - Square) */}
                              <div className="relative aspect-square w-full bg-zinc-100 overflow-hidden border-b border-zinc-100">
                                <img 
                                  src={item.photo} 
                                  referrerPolicy="no-referrer"
                                  alt={item.item_name} 
                                  className="w-full h-full object-cover transform scale-100 group-hover:scale-[1.015] transition-transform duration-300" 
                                />
                                
                                {/* Absolute Bookmark Trigger Sticker */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSaveItem(item.id);
                                  }}
                                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-zinc-150 flex items-center justify-center shadow-sm hover:bg-white active:scale-90 transition-all cursor-pointer z-10"
                                >
                                  <Heart className={`w-4 h-4 transition-colors ${isBookmarked ? 'fill-rose-500 text-rose-500' : 'text-zinc-650'}`} />
                                </button>

                                {/* Relative Time overlay Badge */}
                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-zinc-150 shadow-sm flex items-center gap-1.5 max-w-[65%] shrink-0">
                                  <Clock className="w-3 h-3 text-[#4ECA78] shrink-0" />
                                  <span className="text-[9px] font-bold text-zinc-700 truncate">
                                    {getRelativeTimeInIndonesian(item.found_at)}
                                  </span>
                                </div>

                                {/* Target Safe Location Marker */}
                                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-zinc-150 shadow-sm flex items-center gap-1 max-w-[85%]">
                                  <MapPin className="w-3 h-3 text-[#4ECA78] shrink-0" />
                                  <span className="text-[9px] font-bold text-zinc-750 truncate">
                                    {item.found_location}
                                  </span>
                                </div>
                              </div>

                              {/* Brief Info Row */}
                              <div className="p-4 flex flex-col justify-between bg-white text-[#111111]">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    {item.category && (
                                      <span className="text-[9px] bg-zinc-100 text-zinc-400 font-bold px-2 py-0.5 rounded">
                                        {item.category}
                                      </span>
                                    )}
                                    <span className="text-[9px] bg-emerald-50 text-[#4ECA78] font-bold px-2 py-0.5 rounded">
                                      Tersedia
                                    </span>
                                  </div>
                                  <h5 className="font-display font-bold text-base text-zinc-800 leading-tight truncate">
                                    {item.item_name}
                                  </h5>
                                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                                    {item.description}
                                  </p>
                                </div>

                                {/* Footer Pos Penitipan */}
                                <div className="border-t border-zinc-100 mt-3 pt-3 flex items-center justify-between text-[10px]">
                                  <span className="text-[9px] uppercase tracking-wide font-mono font-bold text-zinc-400">DITITIP DI:</span>
                                  <span className="text-zinc-500 bg-zinc-50 border border-zinc-100 font-bold px-2 py-0.5 rounded-lg truncate max-w-[150px]">
                                    {item.security_post_id === 1 ? '🚪 Pos Gerbang Utama' : '🚗 Pos Parkir Fasilkom'}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })
                      ) : (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-zinc-400 h-60 border border-zinc-150 bg-white rounded-3xl shadow-sm">
                          <span className="text-3xl mb-1.5">📭</span>
                          <span className="text-[13px] font-bold text-zinc-700">Tidak ada penemuan</span>
                          <p className="text-[11px] text-zinc-400 mt-1 max-w-[190px] leading-relaxed">
                            Coba sesuaikan kata kunci atau bersihkan filter pencarian anda.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Bottom stats layout */}
                    <div className="bg-white p-3.5 text-center text-[9px] text-zinc-400 font-bold font-mono border-t border-zinc-150 select-none uppercase tracking-wide">
                      ⚡ Menampilkan {filteredStudentFeedItems.length} arsip barang di pos satpam
                    </div>
                  </motion.div>
                )}

                {/* 6. INDIVIDUAL DETAIL MODAL VIEW (LOCKET-STYLE EXPANDED) */}
                {phoneScreen === 'student_detail' && viewingItem && (
                  <motion.div 
                    key="student_detail"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between bg-[#FCFAF2] text-[#111111] p-4 overflow-y-auto dark-scroll select-none"
                  >
                    <div>
                      {/* Navigation return */}
                      <button 
                        onClick={() => {
                          setViewingItem(null);
                          setPhoneScreen(detailReturnScreen);
                        }}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-700 bg-white px-3 py-1.5 border border-zinc-200 rounded-xl shadow-sm hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer mb-4"
                      >
                        <ArrowLeft className="w-4 h-4 text-zinc-400" />
                        <span>{detailReturnScreen === 'satpam_dashboard' ? "Kembali ke Dashboard" : "Balik ke Feed"}</span>
                      </button>

                      <div className="rounded-2xl overflow-hidden border border-zinc-200 shadow-sm max-h-56 relative bg-zinc-100">
                        <img src={viewingItem.photo} referrerPolicy="no-referrer" alt={viewingItem.item_name} className="w-full h-full object-cover" />
                        
                        {/* Secure Verification */}
                        <div className="absolute top-3 right-3 bg-emerald-50 text-[#4ECA78] font-bold text-[10px] px-3 py-1 border border-emerald-500/10 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>TERSEDIA</span>
                        </div>
                      </div>

                      <div className="space-y-4 mt-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">NAMA BARANG</span>
                            <h4 className="font-display font-bold text-base text-zinc-800 mt-0.5 leading-tight break-words">{viewingItem.item_name}</h4>
                          </div>
                          {viewingItem.category && (
                            <div className="shrink-0 text-right">
                              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">KATEGORI</span>
                              <span className="inline-block mt-1 bg-zinc-100 text-zinc-500 text-[10px] font-bold px-2 py-0.5 rounded">
                                {viewingItem.category}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Location found details */}
                        <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-2xl border border-zinc-150 shadow-sm">
                          <div>
                            <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider block">LOKASI PENEMUAN</span>
                            <span className="text-xs text-zinc-700 block font-bold mt-1 truncate">📍 {viewingItem.found_location}</span>
                          </div>
                          <div>
                            <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-wider block">WAKTU TERCATAT</span>
                            <span className="text-xs text-zinc-700 block font-bold mt-1 truncate">📅 {new Date(viewingItem.found_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour:'numeric', minute:'numeric'})}</span>
                          </div>
                        </div>

                        {/* Longer Description block */}
                        <div>
                          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">💡 CIRI-CIRI FISIK DESKRIPSI</span>
                          <p className="text-xs text-zinc-650 font-medium mt-1 bg-white p-3.5 rounded-2xl border border-zinc-150 leading-relaxed shadow-sm">
                            {viewingItem.description}
                          </p>
                        </div>

                        {/* Crucial: Di mana barang disimpan? */}
                        <div className="bg-emerald-50/50 border border-emerald-500/15 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
                          <div className="bg-white text-[#4ECA78] p-2 border border-emerald-500/10 rounded-xl text-[10px] font-bold select-none">
                            LOKASI
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block leading-none">POS PENITIPAN AKTIF</span>
                            <span className="text-xs font-bold block text-zinc-800 mt-1 leading-tight">
                              {viewingItem.security_post_id === 1 ? "🎒 Satpam Belakang Gerbang Utama" : "🚘 Satpam Dekat Gedung Parkir Depan"}
                            </span>
                            <p className="text-[10px] text-zinc-400 mt-1.5 leading-relaxed font-semibold">
                              Silakan kunjungi pos di atas. Cocokkan identitas kepemilikan barang dengan koordinator satpam jaga membawa KTM anda!
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button 
                        onClick={() => {
                          setViewingItem(null);
                          setPhoneScreen(detailReturnScreen);
                        }}
                        className="w-full bg-[#4ECA78] hover:bg-[#3db866] text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors cursor-pointer uppercase tracking-wider"
                      >
                        {detailReturnScreen === 'satpam_dashboard' ? "Kembali Ke Dashboard Satpam" : "Kembali Ke Feed L&F Grid"}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* 7. SATPAM LOGIN AUTH SCREEN (ADMINISTRATIVE ACCESS FOR FILAMENT) */}
                {phoneScreen === 'satpam_auth' && (
                  <motion.div 
                    key="satpam_auth"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col justify-between p-6 bg-[#FCFAF2] text-[#111111] select-none"
                  >
                    <div>
                      {/* Top back */}
                      <button 
                        onClick={() => setPhoneScreen('landing')}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-700 bg-white px-3 py-1.5 border border-zinc-200 rounded-xl shadow-sm hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer mb-4"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Ke Beranda</span>
                      </button>

                      <div className="my-5 text-center bg-white border border-zinc-200 p-5 rounded-3xl shadow-sm">
                        <div className="w-11 h-11 bg-emerald-50 text-[#4ECA78] rounded-full flex items-center justify-center border border-emerald-500/10 mx-auto text-lg mb-2">
                          🛡️
                        </div>
                        <h3 className="font-display font-bold text-base text-zinc-800">Filament Admin Security</h3>
                        <p className="text-[11px] text-zinc-400 font-semibold mt-1 leading-relaxed">
                          Akses eksklusif Komandan Satpam untuk pengelolaan loker penitipan barang.
                        </p>
                      </div>

                      <form onSubmit={handleSatpamLogin} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">EMAIL ADMINISTRATOR</label>
                          <input 
                            type="email"
                            required
                            placeholder="satpam@kampus.ac.id"
                            value={satpamEmail}
                            onChange={(e) => setSatpamEmail(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-[#111111] font-bold outline-none shadow-sm transition-all placeholder-zinc-300"
                          />
                          <p className="text-[10px] text-zinc-400 mt-1 leading-normal font-mono">
                            Email default: <span className="bg-emerald-50 border border-emerald-500/10 px-1 rounded text-[#4ECA78] font-bold">satpam@kampus.ac.id</span>
                          </p>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wide mb-1 select-none">CODE PASSKONSOL</label>
                          <input 
                            type="password"
                            required
                            placeholder="satpampassing"
                            value={satpamPassword}
                            onChange={(e) => setSatpamPassword(e.target.value)}
                            className="w-full bg-white border border-zinc-200 focus:border-[#4ECA78] focus:ring-1 focus:ring-[#4ECA78] text-xs p-3 rounded-xl text-zinc-800 outline-none shadow-sm transition-all placeholder-zinc-300"
                          />
                          <p className="text-[10px] text-zinc-400 mt-1 leading-normal font-mono">
                            Pass default: <span className="bg-emerald-50 border border-emerald-500/10 px-1 rounded text-[#4ECA78] font-bold">satpampassing</span>
                          </p>
                        </div>

                        {satpamError && (
                          <div className="p-3 rounded-xl bg-rose-50 border border-rose-500/10 text-[10px] text-rose-500 font-bold flex items-start gap-2 leading-tight shadow-sm">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                            <span>{satpamError}</span>
                          </div>
                        )}

                        <button 
                          type="submit"
                          className="w-full bg-[#4ECA78] hover:bg-[#3db866] text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-colors cursor-pointer uppercase tracking-wider"
                        >
                          MASUK KE FILAMENT ADMIN 🛡️
                        </button>
                      </form>
                    </div>

                    <p className="text-[9px] text-center text-zinc-400 leading-relaxed pt-4 font-semibold">
                      Terproteksi gerbang validasi Laravel Fortify & Filament V3 Security Shield.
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
                    className="absolute inset-0 flex flex-col justify-between bg-[#FCFAF2] text-[#111111] select-none"
                  >
                    {/* Filament Small Panel Header */}
                    <div className="p-3 bg-white border-b border-zinc-150 flex items-center gap-2.5 z-30">
                      <button 
                        onClick={() => {
                          setIsSatpamLoggedIn(false);
                          setPhoneScreen('landing');
                        }}
                        className="p-1.5 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 active:scale-95 transition-all shrink-0 cursor-pointer text-[#111111] shadow-sm"
                        title="Keluar"
                      >
                        <ArrowLeft className="w-4 h-4 text-zinc-650" />
                      </button>
                      
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#4ECA78] animate-pulse"></span>
                          <span className="text-[11px] font-bold text-zinc-800 tracking-tight uppercase">SATPAM SESSION</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setIsSatpamLoggedIn(false);
                          setPhoneScreen('landing');
                        }}
                        className="text-[10px] bg-red-50 text-red-650 border border-red-500/10 font-bold px-2.5 py-1.5 rounded-lg active:scale-95 transition shrink-0 cursor-pointer"
                      >
                        KELUAR
                      </button>
                    </div>

                    {/* Integrated Filament Tabs & Counters */}
                    <div className="bg-white p-3 border-b border-zinc-150 flex flex-col gap-2.5">
                      
                      {/* Statistical Counters Grid */}
                      <div className="grid grid-cols-3 gap-2 px-0.5">
                        <div className="bg-[#FCFAF2] p-2 rounded-2xl border border-zinc-200 text-center">
                          <span className="text-[8px] text-zinc-400 uppercase font-bold block leading-none">TOTAL ARSIP</span>
                          <span className="text-xs text-zinc-700 font-bold block mt-1.5">{stats.total}</span>
                        </div>
                        <div className="bg-emerald-50/40 p-2 rounded-2xl border border-emerald-500/10 text-center">
                          <span className="text-[8px] text-emerald-500 uppercase font-bold block leading-none">TERSEDIA</span>
                          <span className="text-xs text-[#4ECA78] font-bold block mt-1.5">{stats.tersedia}</span>
                        </div>
                        <div className="bg-red-50/25 p-2 rounded-2xl border border-red-500/10 text-center">
                          <span className="text-[8px] text-red-500 uppercase font-bold block leading-none font-bold">DIAMBIL</span>
                          <span className="text-xs text-red-500 font-bold block mt-1.5">{stats.diambil}</span>
                        </div>
                      </div>

                      {/* Filter category tabs */}
                      <div className="grid grid-cols-3 gap-1.5 text-[9px] font-bold pt-0.5">
                        <button 
                          onClick={() => setFilamentFilterStatus('semua')}
                          className={`py-1.5 rounded-lg border transition-all cursor-pointer font-bold text-[9px] ${filamentFilterStatus === 'semua' ? 'bg-[#4ECA78] text-white border-[#4ECA78]' : 'bg-[#FCFAF2] border-zinc-200 text-zinc-500'}`}
                        >
                          SEMUA
                        </button>
                        <button 
                          onClick={() => setFilamentFilterStatus('tersedia')}
                          className={`py-1.5 rounded-lg border transition-all cursor-pointer font-bold text-[9px] ${filamentFilterStatus === 'tersedia' ? 'bg-[#4ECA78] text-white border-[#4ECA78]' : 'bg-[#FCFAF2] border-zinc-200 text-zinc-500'}`}
                        >
                          TERSEDIA
                        </button>
                        <button 
                          onClick={() => setFilamentFilterStatus('sudah_diambil')}
                          className={`py-1.5 rounded-lg border transition-all cursor-pointer font-bold text-[9px] ${filamentFilterStatus === 'sudah_diambil' ? 'bg-[#4ECA78] text-white border-[#4ECA78]' : 'bg-[#FCFAF2] border-zinc-200 text-zinc-500'}`}
                        >
                          DIAMBIL
                        </button>
                      </div>

                      {/* Fast create item trigger */}
                      <button
                        onClick={() => setIsAdminAdding(!isAdminAdding)}
                        className="w-full bg-[#FCFAF2] hover:bg-white border border-zinc-200 py-2 rounded-xl text-[10px] text-zinc-700 font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {isAdminAdding ? "❌ Batal Catat Record" : "➕ Catat Laporan Masuk"}
                      </button>
                    </div>

                    {/* TABLE BODY DISPLAY */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 pb-5" style={{ backgroundColor: '#FCFAF2' }}>
                      
                      {/* ADMIN ADD FORM REVEALED */}
                      {isAdminAdding && (
                        <form onSubmit={handleAdminCreateItem} className="bg-white p-4 rounded-2xl border border-zinc-150 space-y-3 shadow-sm">
                          <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider select-none">📁 ENTRI DATA BARU (SATPAM)</span>
                          
                          <input 
                            name="admin_name"
                            required
                            type="text"
                            placeholder="Nama barang..."
                            className="w-full bg-[#FCFAF2] border border-zinc-200 focus:border-[#4ECA78] text-xs p-2.5 rounded-xl text-zinc-805 outline-none"
                          />
                          
                          <input 
                            name="admin_location"
                            required
                            type="text"
                            placeholder="Lokasi penemuan (misal: GSG)..."
                            className="w-full bg-[#FCFAF2] border border-zinc-200 focus:border-[#4ECA78] text-xs p-2.5 rounded-xl text-zinc-805 outline-none"
                          />

                          <input 
                            name="admin_desc"
                            type="text"
                            placeholder="Ciri fisik tambahan..."
                            className="w-full bg-[#FCFAF2] border border-zinc-200 focus:border-[#4ECA78] text-xs p-2.5 rounded-xl text-zinc-805 outline-none"
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <select 
                              name="admin_post" 
                              className="bg-[#FCFAF2] border border-zinc-200 text-xs font-bold p-2.5 rounded-xl outline-none text-zinc-700 focus:border-[#4ECA78]"
                            >
                              <option value="1">Pos Gerbang</option>
                              <option value="2">Pos Parkiran</option>
                            </select>

                            <select 
                              name="admin_photo"
                              className="bg-[#FCFAF2] border border-zinc-200 text-xs font-bold p-2.5 rounded-xl outline-none text-zinc-700 focus:border-[#4ECA78]"
                            >
                              {PRESET_MOCK_PHOTOS.map((ph, i) => (
                                <option key={i} value={ph.url}>{ph.name}</option>
                              ))}
                            </select>
                          </div>

                          <button 
                            type="submit"
                            className="w-full bg-[#4ECA78] hover:bg-[#3db866] text-white font-bold py-2 rounded-xl text-[10px] shadow-sm uppercase tracking-wider cursor-pointer transition-colors"
                          >
                            Simpan Ke Database Filament 💾
                          </button>
                        </form>
                      )}

                      {/* Database list rows */}
                      {items
                        .filter(itm => filamentFilterStatus === 'semua' || itm.status === filamentFilterStatus)
                        .map(itm => (
                          <div 
                            key={itm.id}
                            className="bg-white p-3 rounded-2xl border border-zinc-150 flex items-start gap-3 shadow-sm select-none"
                          >
                            <img 
                              src={itm.photo} 
                              referrerPolicy="no-referrer" 
                              alt="" 
                              className="w-11 h-11 rounded-xl object-cover border border-zinc-150 shrink-0 cursor-pointer hover:opacity-90 active:scale-95 transition-all" 
                              onClick={() => {
                                setViewingItem(itm);
                                setDetailReturnScreen('satpam_dashboard');
                                setPhoneScreen('student_detail');
                              }}
                              title="Lihat Detail Foto"
                            />
                            
                            <div className="flex-grow min-w-0">
                              <div className="flex items-start justify-between gap-1">
                                <h6 
                                  onClick={() => {
                                    setViewingItem(itm);
                                    setDetailReturnScreen('satpam_dashboard');
                                    setPhoneScreen('student_detail');
                                  }}
                                  className="text-[11px] font-bold text-zinc-800 leading-tight truncate pr-1 cursor-pointer hover:text-emerald-500 transition-colors"
                                  title="Lihat info detail"
                                >
                                  {itm.item_name}
                                </h6>
                                
                                {/* DB Status Toggle Button (Crucial Course Requirement) */}
                                <button
                                  onClick={() => handleToggleStatus(itm.id)}
                                  className={"px-2 py-0.5 rounded-xl text-[8px] tracking-wide font-bold uppercase shrink-0 border transition-colors cursor-pointer " + (
                                    itm.status === 'tersedia' 
                                      ? 'bg-emerald-50 text-[#4ECA78] border-emerald-500/15' 
                                      : 'bg-zinc-50 text-zinc-500 border-zinc-200'
                                  )}
                                  title="Ganti status barang"
                                >
                                  {itm.status === 'tersedia' ? 'Tersedia' : 'Diambil'}
                                </button>
                              </div>

                              <p className="text-[9px] text-[#4ECA78] font-bold truncate mt-1">📍 {itm.found_location}</p>
                              
                              <div className="flex items-center justify-between text-[8px] text-zinc-400 font-bold mt-2 pt-2 border-t border-zinc-100">
                                <span>Pos Satpam: {itm.security_post_id === 1 ? "Gerbang" : "Parkir"}</span>
                                <div className="flex items-center gap-1.5">
                                  {/* Detail Link */}
                                  <button 
                                    onClick={() => {
                                      setViewingItem(itm);
                                      setDetailReturnScreen('satpam_dashboard');
                                      setPhoneScreen('student_detail');
                                    }} 
                                    className="text-emerald-600 hover:text-emerald-700 font-bold underline cursor-pointer mr-1"
                                  >
                                    Detail
                                  </button>
                                  <span className="text-zinc-300">•</span>
                                  {/* Delete directly */}
                                  <button 
                                    onClick={() => handleDeleteItem(itm.id)} 
                                    className="text-rose-500 hover:text-rose-600 font-bold underline cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                      ))}

                      {items.filter(itm => filamentFilterStatus === 'semua' || itm.status === filamentFilterStatus).length === 0 && (
                        <p className="text-center text-xs text-zinc-400 font-semibold py-6">Hasil nihil untuk kategori ini.</p>
                      )}
                    </div>

                    {/* Footer hint */}
                    <div className="bg-white p-2.5 text-center text-[9px] text-zinc-400 border-t border-zinc-150 font-mono font-bold uppercase select-none">
                      Filament V3 • ORM Database Active Sync
                    </div>

                    {/* Custom Modal Confirmation for Delete (Works in iframe Sandbox!) */}
                    <AnimatePresence>
                      {deletingItemId !== null && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 rounded-3xl"
                        >
                          <motion.div 
                            initial={{ scale: 0.95, y: 10 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 10 }}
                            className="w-full max-w-[240px] bg-white border border-zinc-150 rounded-2xl p-5 shadow-sm text-center text-[#111111]"
                          >
                            <div className="w-10 h-10 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-rose-500/10">
                              <AlertCircle className="w-5 h-5 text-rose-500" />
                            </div>
                            
                            <h4 className="text-zinc-805 font-bold text-sm">Hapus Laporan?</h4>
                            <p className="text-zinc-400 text-[11px] mt-1.5 font-semibold leading-relaxed">
                              Apakah anda yakin ingin menghapus arsip barang temuan ini secara permanen dari basis data kampus?
                            </p>

                            <div className="grid grid-cols-2 gap-2 mt-4 text-[10px]">
                              <button
                                type="button"
                                onClick={() => setDeletingItemId(null)}
                                className="bg-zinc-100 hover:bg-zinc-200 text-zinc-650 font-bold py-2 rounded-xl transition-all cursor-pointer"
                              >
                                Batal
                              </button>
                              
                              <button
                                type="button"
                                onClick={confirmDelete}
                                className="bg-rose-505 hover:bg-rose-600 text-white font-bold py-2 rounded-xl transition-all cursor-pointer"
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

      </main>

      {false && (
        <>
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

          {/* FOOTER */}
          <footer className="bg-slate-900 text-slate-400 py-6 px-6 border-t border-slate-800 text-center text-xs mt-12 font-mono">
            <p className="text-slate-300">
              Dirancang sepenuhnya oleh Senior Laravel Developer, UI/UX Designer, dan System Analyst.
            </p>
            <p className="mt-1 text-slate-500">
              © 2026 Lost & Found Kampus • Teruji Berjalan Baik Pada Browser Mobile & Desktop
            </p>
          </footer>
        </>
      )}

    </div>
  );
}
