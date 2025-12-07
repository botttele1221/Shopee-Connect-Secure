import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { MapPin, Camera, Eye, EyeOff, QrCode, ChevronDown, Check, X, AlertCircle } from "lucide-react";
import { SiFacebook, SiGoogle, SiApple } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { loginSchema, type LoginFormData, type PermissionStatus, type PermissionState } from "@shared/schema";

type Language = "id" | "en";

const translations = {
  id: {
    welcome: "Selamat datang kembali!",
    subtitle: "Masuk ke akun Shopee Anda",
    phoneOrEmail: "No. Handphone / Email",
    password: "Kata Sandi",
    forgot: "Lupa?",
    login: "MASUK",
    or: "ATAU",
    facebook: "Facebook",
    google: "Google",
    apple: "Apple",
    qrLogin: "Login dengan QR",
    qrInstructions: "Pindai kode QR dengan aplikasi Shopee untuk masuk",
    back: "Kembali",
    locationTitle: "Izin Lokasi",
    locationDesc: "Kami membutuhkan akses lokasi untuk menemukan toko terdekat dan estimasi pengiriman",
    allowLocation: "Izinkan Lokasi",
    cameraTitle: "Izin Kamera",
    cameraDesc: "Kami membutuhkan akses kamera untuk scan kode QR dan verifikasi",
    allowCamera: "Izinkan Kamera",
    granted: "Diizinkan",
    denied: "Ditolak",
    notRequested: "Belum diminta",
    unavailable: "Tidak tersedia",
    help: "Bantuan",
    privacy: "Privasi",
    terms: "Syarat & Ketentuan",
    copyright: "2024 Shopee",
    noAccount: "Belum punya akun?",
    register: "Daftar",
  },
  en: {
    welcome: "Welcome back!",
    subtitle: "Sign in to your Shopee account",
    phoneOrEmail: "Phone Number / Email",
    password: "Password",
    forgot: "Forgot?",
    login: "LOG IN",
    or: "OR",
    facebook: "Facebook",
    google: "Google",
    apple: "Apple",
    qrLogin: "Login with QR",
    qrInstructions: "Scan the QR code with the Shopee app to sign in",
    back: "Back",
    locationTitle: "Location Permission",
    locationDesc: "We need location access to find nearby stores and delivery estimates",
    allowLocation: "Allow Location",
    cameraTitle: "Camera Permission",
    cameraDesc: "We need camera access for QR code scanning and verification",
    allowCamera: "Allow Camera",
    granted: "Granted",
    denied: "Denied",
    notRequested: "Not requested",
    unavailable: "Unavailable",
    help: "Help",
    privacy: "Privacy",
    terms: "Terms & Conditions",
    copyright: "2024 Shopee",
    noAccount: "Don't have an account?",
    register: "Register",
  },
};

export default function LoginPage() {
  const [language, setLanguage] = useState<Language>("id");
  const [showPassword, setShowPassword] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [permissions, setPermissions] = useState<PermissionState>({
    location: "not_requested",
    camera: "not_requested",
  });
  const { toast } = useToast();
  const t = translations[language];

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phoneOrEmail: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await apiRequest("POST", "/api/login", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: language === "id" ? "Berhasil!" : "Success!",
        description: language === "id" ? "Login berhasil" : "Login successful",
      });
    },
    onError: (error: Error) => {
      let message = language === "id" ? "Login gagal" : "Login failed";
      try {
        const parsed = JSON.parse(error.message.split(": ").slice(1).join(": "));
        if (parsed.message) {
          message = parsed.message;
        }
      } catch {
        if (error.message.includes("401")) {
          message = language === "id" 
            ? "Nomor HP/Email atau kata sandi salah" 
            : "Invalid phone/email or password";
        }
      }
      toast({
        title: language === "id" ? "Gagal!" : "Failed!",
        description: message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const requestLocationPermission = useCallback(async () => {
    if (!navigator.geolocation) {
      setPermissions(prev => ({ ...prev, location: "unavailable" }));
      toast({
        title: language === "id" ? "Tidak Tersedia" : "Unavailable",
        description: language === "id" ? "Geolokasi tidak didukung browser Anda" : "Geolocation is not supported by your browser",
        variant: "destructive",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        setPermissions(prev => ({ ...prev, location: "granted" }));
        toast({
          title: language === "id" ? "Berhasil!" : "Success!",
          description: language === "id" ? "Akses lokasi diizinkan" : "Location access granted",
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setPermissions(prev => ({ ...prev, location: "denied" }));
          toast({
            title: language === "id" ? "Ditolak" : "Denied",
            description: language === "id" ? "Akses lokasi ditolak" : "Location access denied",
            variant: "destructive",
          });
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setPermissions(prev => ({ ...prev, location: "unavailable" }));
          toast({
            title: language === "id" ? "Tidak Tersedia" : "Unavailable",
            description: language === "id" ? "Lokasi tidak dapat diakses" : "Location is unavailable",
            variant: "destructive",
          });
        } else {
          setPermissions(prev => ({ ...prev, location: "denied" }));
          toast({
            title: language === "id" ? "Error" : "Error",
            description: language === "id" ? "Gagal mendapatkan lokasi" : "Failed to get location",
            variant: "destructive",
          });
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }
    );
  }, [language, toast]);

  const requestCameraPermission = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPermissions(prev => ({ ...prev, camera: "unavailable" }));
      toast({
        title: language === "id" ? "Tidak Tersedia" : "Unavailable",
        description: language === "id" ? "Kamera tidak didukung browser Anda" : "Camera is not supported by your browser",
        variant: "destructive",
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop());
      setPermissions(prev => ({ ...prev, camera: "granted" }));
      toast({
        title: language === "id" ? "Berhasil!" : "Success!",
        description: language === "id" ? "Akses kamera diizinkan" : "Camera access granted",
      });
    } catch (error) {
      if (error instanceof Error && error.name === "NotAllowedError") {
        setPermissions(prev => ({ ...prev, camera: "denied" }));
        toast({
          title: language === "id" ? "Ditolak" : "Denied",
          description: language === "id" ? "Akses kamera ditolak" : "Camera access denied",
          variant: "destructive",
        });
      } else {
        setPermissions(prev => ({ ...prev, camera: "unavailable" }));
        toast({
          title: language === "id" ? "Error" : "Error",
          description: language === "id" ? "Tidak dapat mengakses kamera" : "Cannot access camera",
          variant: "destructive",
        });
      }
    }
  }, [language, toast]);

  const getPermissionBadge = (status: PermissionStatus) => {
    switch (status) {
      case "granted":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <Check className="w-3 h-3 mr-1" />
            {t.granted}
          </Badge>
        );
      case "denied":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
            <X className="w-3 h-3 mr-1" />
            {t.denied}
          </Badge>
        );
      case "unavailable":
        return (
          <Badge variant="secondary" className="bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            <AlertCircle className="w-3 h-3 mr-1" />
            {t.unavailable}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-muted-foreground">
            {t.notRequested}
          </Badge>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-primary">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 192 65" className="h-8 w-auto fill-white">
              <path d="M25.8 24.8C24.4 13.5 16.6 6.3 5.5 5.2V5.5c9.6 1 16.3 7.3 17.5 17.1.4 3.6-.3 7-1.7 10.1-.9 2-2 3.8-3.2 5.5C15 42.6 10.5 46 5.5 48.3v.3c6.3-2.7 11.4-6.8 15-12.2 3.3-5 4.9-10.6 5.3-11.6zm8.4-1.3c-.8 4.6-2.4 8.9-4.9 12.8-4.4 7.3-10.7 12.4-18.6 15.7l-.2-.2c7.3-3.5 13.2-8.5 17.4-15.3 2.4-3.8 4-8 4.7-12.5.8-4.3.4-8.4-1.2-12.3C28.8 6 23.9 1.8 17.3.4L17.5 0c7.7 1.6 13.5 6.6 16 14 1.2 3.2 1.3 6.3.7 9.5z"/>
              <path d="M48.4 23.1c0 1.3-.1 2.5-.3 3.8-.6 5.3-2.5 10.2-5.6 14.5-4.3 6-10 10.3-17 13l-.2-.2c6.5-2.8 11.8-7 15.8-12.7 2.9-4.1 4.8-8.7 5.4-13.7.3-2.3.4-4.7.2-7-.4-5.6-2.3-10.7-5.7-15.2-1.4-1.8-3-3.4-4.8-4.8l.2-.3c2 1.5 3.8 3.2 5.4 5.2 4.2 5.4 6.4 11.5 6.6 17.4z"/>
            </svg>
            <span className="text-xl font-bold text-white tracking-tight">Shopee</span>
          </div>
          <Select value={language} onValueChange={(v: Language) => setLanguage(v)}>
            <SelectTrigger 
              className="w-24 h-8 bg-white/10 border-white/20 text-white text-sm"
              data-testid="select-language"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="id" data-testid="option-language-id">Indonesia</SelectItem>
              <SelectItem value="en" data-testid="option-language-en">English</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-[400px] space-y-6">
          {!showQR ? (
            <>
              <div className="text-center space-y-2 pb-2">
                <h1 className="text-2xl md:text-[28px] font-bold text-foreground" data-testid="text-welcome">
                  {t.welcome}
                </h1>
                <p className="text-muted-foreground text-sm" data-testid="text-subtitle">
                  {t.subtitle}
                </p>
              </div>

              <Card className="border">
                <CardContent className="p-6">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="phoneOrEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="flex">
                                <div className="flex items-center gap-1 px-3 border border-r-0 rounded-l-lg bg-muted text-muted-foreground text-sm">
                                  <span>+62</span>
                                  <ChevronDown className="w-4 h-4" />
                                </div>
                                <Input
                                  {...field}
                                  placeholder={t.phoneOrEmail}
                                  className="rounded-l-none h-12 text-base"
                                  data-testid="input-phone-email"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  {...field}
                                  type={showPassword ? "text" : "password"}
                                  placeholder={t.password}
                                  className="h-12 text-base pr-16"
                                  data-testid="input-password"
                                />
                                <div className="absolute right-0 top-0 h-full flex items-center gap-1 pr-1">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="h-8 w-8"
                                    data-testid="button-toggle-password"
                                  >
                                    {showPassword ? (
                                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                                    ) : (
                                      <Eye className="w-4 h-4 text-muted-foreground" />
                                    )}
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="link"
                                    className="h-8 px-2 text-primary text-sm font-medium"
                                    data-testid="link-forgot"
                                  >
                                    {t.forgot}
                                  </Button>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full h-12 text-base font-semibold"
                        disabled={loginMutation.isPending}
                        data-testid="button-login"
                      >
                        {loginMutation.isPending ? (
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          t.login
                        )}
                      </Button>
                    </form>
                  </Form>

                  <div className="flex items-center gap-4 my-6">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground font-medium">{t.or}</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant="outline"
                      className="h-11 flex items-center justify-center gap-2"
                      data-testid="button-facebook"
                    >
                      <SiFacebook className="w-5 h-5 text-[#1877F2]" />
                      <span className="text-xs hidden sm:inline">{t.facebook}</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-11 flex items-center justify-center gap-2"
                      data-testid="button-google"
                    >
                      <SiGoogle className="w-5 h-5 text-[#EA4335]" />
                      <span className="text-xs hidden sm:inline">{t.google}</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-11 flex items-center justify-center gap-2"
                      data-testid="button-apple"
                    >
                      <SiApple className="w-5 h-5" />
                      <span className="text-xs hidden sm:inline">{t.apple}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Button
                variant="outline"
                className="w-full h-11 gap-2"
                onClick={() => setShowQR(true)}
                data-testid="button-qr-login"
              >
                <QrCode className="w-5 h-5" />
                {t.qrLogin}
              </Button>

              <div className="space-y-3 pt-2">
                <Card className="border">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h3 className="font-medium text-foreground" data-testid="text-location-title">
                            {t.locationTitle}
                          </h3>
                          {getPermissionBadge(permissions.location)}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1" data-testid="text-location-desc">
                          {t.locationDesc}
                        </p>
                        {permissions.location === "not_requested" && (
                          <Button
                            onClick={requestLocationPermission}
                            className="w-full mt-3 h-10"
                            data-testid="button-allow-location"
                          >
                            {t.allowLocation}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Camera className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h3 className="font-medium text-foreground" data-testid="text-camera-title">
                            {t.cameraTitle}
                          </h3>
                          {getPermissionBadge(permissions.camera)}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1" data-testid="text-camera-desc">
                          {t.cameraDesc}
                        </p>
                        {permissions.camera === "not_requested" && (
                          <Button
                            onClick={requestCameraPermission}
                            className="w-full mt-3 h-10"
                            data-testid="button-allow-camera"
                          >
                            {t.allowCamera}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <p className="text-center text-sm text-muted-foreground">
                {t.noAccount}{" "}
                <Button variant="link" className="p-0 h-auto text-primary font-medium" data-testid="link-register">
                  {t.register}
                </Button>
              </p>
            </>
          ) : (
            <>
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-foreground">{t.qrLogin}</h1>
                <p className="text-muted-foreground text-sm">{t.qrInstructions}</p>
              </div>

              <Card className="border">
                <CardContent className="p-6 flex flex-col items-center">
                  <div className="w-[200px] h-[200px] bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                    <div className="grid grid-cols-5 grid-rows-5 gap-1 w-40 h-40">
                      {Array.from({ length: 25 }).map((_, i) => (
                        <div
                          key={i}
                          className={`rounded-sm ${
                            [0, 1, 2, 4, 5, 6, 10, 12, 14, 18, 19, 20, 22, 23, 24].includes(i)
                              ? "bg-foreground"
                              : "bg-transparent"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4 text-center">
                    {t.qrInstructions}
                  </p>
                </CardContent>
              </Card>

              <Button
                variant="outline"
                className="w-full h-11"
                onClick={() => setShowQR(false)}
                data-testid="button-back"
              >
                {t.back}
              </Button>
            </>
          )}
        </div>
      </main>

      <footer className="border-t py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-help">
              {t.help}
            </Button>
            <span className="text-muted-foreground/30">|</span>
            <Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-privacy">
              {t.privacy}
            </Button>
            <span className="text-muted-foreground/30">|</span>
            <Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-terms">
              {t.terms}
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-4" data-testid="text-copyright">
            © {t.copyright}
          </p>
        </div>
      </footer>
    </div>
  );
}
