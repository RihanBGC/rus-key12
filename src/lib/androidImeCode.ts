import { ApkBuildConfig, DEFAULT_APK_CONFIG, KeyboardMode, ThemeId } from './keyboardData';
import type { ZipEntry } from './zipBuilder';

export interface CodeSnippetFile {
  filename: string;
  label: string;
  code: string;
}

export function sanitizePackageId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .split('.')
    .filter(Boolean)
    .map((seg) => (/^[0-9]/.test(seg) ? `a${seg}` : seg))
    .join('.');
  const parts = cleaned.split('.').filter(Boolean);
  if (parts.length < 2) return 'com.bornomala.keyboard';
  return parts.slice(0, 5).join('.');
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, "\\'");
}

function escapeKotlinString(raw: string): string {
  return raw.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$').replace(/\n/g, ' ');
}

function modeToEnumName(mode: KeyboardMode): string {
  switch (mode) {
    case 'bn-jatiya':
      return 'JATIYA';
    case 'bn-probhat':
      return 'PROBHAT';
    case 'bn-phonetic':
      return 'PHONETIC';
    case 'en':
      return 'ENGLISH';
  }
}

function validTheme(theme: ThemeId): ThemeId {
  return ['classic', 'daylight', 'slate', 'emerald', 'paper'].includes(theme) ? theme : 'classic';
}

function indentBlock(text: string, spaces: number): string {
  const pad = ' '.repeat(spaces);
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n$/, '')
    .split('\n')
    .map((line) => (line.length > 0 ? pad + line : ''))
    .join('\n');
}

function makeHeredocStep(path: string, content: string): string {
  return `          cat <<'BORNOMALA_EOF' > ${path}\n${indentBlock(content, 10)}\n          BORNOMALA_EOF`;
}

export function generateAndroidProjectFiles(rawConfig: ApkBuildConfig = DEFAULT_APK_CONFIG) {
  const pkg = sanitizePackageId(rawConfig.packageId);
  const pkgPath = pkg.replace(/\./g, '/');
  const appNameSafe = rawConfig.appName.trim() || 'বর্ণমালা কিবোর্ড';
  const imeNameSafe = rawConfig.imeName.trim() || `${appNameSafe} বাংলা ও ইংলিশ`;
  const appNameXml = escapeXml(appNameSafe);
  const imeNameXml = escapeXml(imeNameSafe);
  const appNameKt = escapeKotlinString(appNameSafe);
  const versionName = (rawConfig.versionName.trim() || '1.0.0').replace(/[^0-9A-Za-z._-]/g, '');
  const versionCode = Math.max(1, Math.floor(Number(rawConfig.versionCode) || 1));
  const minSdk = rawConfig.minSdk === 30 ? 30 : 24;
  const defaultTheme = validTheme(rawConfig.defaultTheme);
  const defaultModeEnum = modeToEnumName(rawConfig.defaultMode);
  const defaultHeight = rawConfig.keyHeight || 'normal';
  const defaultNumberRow = Boolean(rawConfig.showNumberRow);
  const defaultHaptics = Boolean(rawConfig.hapticsEnabled);
  const defaultPopup = Boolean(rawConfig.showKeyPopup);
  const defaultAutoSpace = Boolean(rawConfig.autoSpaceOnSuggestion);

  const safeArtifactName =
    appNameSafe
      .replace(/[^A-Za-z0-9_-]/g, '')
      .slice(0, 24) || 'Bangla-Keyboard';

  const settingsGradleKts = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "BanglaKeyboard"
include(":app")
`;

  const rootBuildGradleKts = `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const appBuildGradleKts = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${pkg}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = ${minSdk}
        targetSdk = 35
        versionCode = ${versionCode}
        versionName = "${versionName}"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`;

  const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.INTERNET" />

    <queries>
        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.BornoMala">

        <activity
            android:name=".SettingsActivity"
            android:exported="true"
            android:label="@string/app_name"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".BornoMalaIME"
            android:exported="true"
            android:label="@string/ime_name"
            android:permission="android.permission.BIND_INPUT_METHOD">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>
    </application>
</manifest>
`;

  const methodXml = `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="${pkg}.SettingsActivity"
    android:supportsSwitchingToNextInputMethod="true">

    <subtype
        android:label="বাংলা (জাতীয়)"
        android:imeSubtypeLocale="bn_BD"
        android:imeSubtypeMode="keyboard"
        android:languageTag="bn-BD" />

    <subtype
        android:label="বাংলা (ফনেটিক)"
        android:imeSubtypeLocale="bn_BD"
        android:imeSubtypeMode="keyboard"
        android:languageTag="bn-BD" />

    <subtype
        android:label="বাংলা (প্রভাত)"
        android:imeSubtypeLocale="bn_BD"
        android:imeSubtypeMode="keyboard"
        android:languageTag="bn-BD" />

    <subtype
        android:label="English (US)"
        android:imeSubtypeLocale="en_US"
        android:imeSubtypeMode="keyboard"
        android:languageTag="en-US" />
</input-method>
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${appNameXml}</string>
    <string name="ime_name">${imeNameXml}</string>
</resources>
`;

  const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.BornoMala" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <item name="colorPrimary">#066F61</item>
        <item name="colorPrimaryVariant">#05584D</item>
        <item name="colorSecondary">#14B8A6</item>
        <item name="android:statusBarColor">#066F61</item>
    </style>
</resources>
`;

  const launcherBgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#066F61"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`;

  const launcherFgXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Keyboard body -->
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M24,34h60c3.31,0 6,2.69 6,6v28c0,3.31 -2.69,6 -6,6H24c-3.31,0 -6,-2.69 -6,-6V40C18,36.69 20.69,34 24,34z" />
    <!-- Row 1 keys -->
    <path android:fillColor="#066F61" android:pathData="M24,41h7v6h-7z" />
    <path android:fillColor="#066F61" android:pathData="M34,41h7v6h-7z" />
    <path android:fillColor="#066F61" android:pathData="M44,41h7v6h-7z" />
    <path android:fillColor="#066F61" android:pathData="M54,41h7v6h-7z" />
    <path android:fillColor="#066F61" android:pathData="M64,41h7v6h-7z" />
    <path android:fillColor="#066F61" android:pathData="M74,41h10v6h-10z" />
    <!-- Row 2 keys -->
    <path android:fillColor="#0F766E" android:pathData="M24,51h10v6h-10z" />
    <path android:fillColor="#0F766E" android:pathData="M37,51h7v6h-7z" />
    <path android:fillColor="#0F766E" android:pathData="M47,51h7v6h-7z" />
    <path android:fillColor="#0F766E" android:pathData="M57,51h7v6h-7z" />
    <path android:fillColor="#0F766E" android:pathData="M67,51h7v6h-7z" />
    <path android:fillColor="#0F766E" android:pathData="M77,51h7v6h-7z" />
    <!-- Spacebar -->
    <path android:fillColor="#066F61" android:pathData="M24,61h14v6h-14z" />
    <path android:fillColor="#0D9488" android:pathData="M41,61h26v6h-26z" />
    <path android:fillColor="#066F61" android:pathData="M70,61h14v6h-14z" />
</vector>
`;

  const adaptiveIconXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;

  const legacyIconXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@drawable/ic_launcher_background" />
    <item android:drawable="@drawable/ic_launcher_foreground" />
</layer-list>
`;

  const phoneticEngineKt = `package ${pkg}

object PhoneticEngine {
    private val bnDict = linkedMapOf(
        "ami" to listOf("আমি", "আমী"),
        "amra" to listOf("আমরা"),
        "amar" to listOf("আমার", "অমর"),
        "amader" to listOf("আমাদের"),
        "tumi" to listOf("তুমি"),
        "tomar" to listOf("তোমার"),
        "tomra" to listOf("তোমরা"),
        "apni" to listOf("আপনি"),
        "apnar" to listOf("আপনার"),
        "apnara" to listOf("আপনারা"),
        "se" to listOf("সে", "যে"),
        "tar" to listOf("তার", "তারা"),
        "tader" to listOf("তাদের"),
        "eta" to listOf("এটা", "এটি"),
        "ota" to listOf("ওটা"),
        "bangla" to listOf("বাংলা", "বাঙলা"),
        "bangladesh" to listOf("বাংলাদেশ"),
        "bangladesher" to listOf("বাংলাদেশের"),
        "desh" to listOf("দেশ"),
        "bhasha" to listOf("ভাষা"),
        "kotha" to listOf("কথা"),
        "kemon" to listOf("কেমন"),
        "aso" to listOf("আছো", "আসো"),
        "acho" to listOf("আছো"),
        "achi" to listOf("আছি"),
        "achhi" to listOf("আছি"),
        "achen" to listOf("আছেন"),
        "ache" to listOf("আছে"),
        "ase" to listOf("আছে", "আসে"),
        "chilo" to listOf("ছিলো", "ছিল"),
        "hobe" to listOf("হবে"),
        "hoy" to listOf("হয়"),
        "holo" to listOf("হলো", "হল"),
        "hocche" to listOf("হচ্ছে"),
        "korbo" to listOf("করবো"),
        "koro" to listOf("করো"),
        "kori" to listOf("করি"),
        "korte" to listOf("করতে"),
        "korchi" to listOf("করছি"),
        "korechi" to listOf("করেছি"),
        "kore" to listOf("করে"),
        "korben" to listOf("করবেন"),
        "bhalo" to listOf("ভালো", "ভাল"),
        "valo" to listOf("ভালো", "ভাল"),
        "bhalobashi" to listOf("ভালোবাসি"),
        "valobashi" to listOf("ভালোবাসি"),
        "valobasha" to listOf("ভালোবাসা"),
        "kharap" to listOf("খারাপ"),
        "sundor" to listOf("সুন্দর"),
        "shundor" to listOf("সুন্দর"),
        "khub" to listOf("খুব"),
        "onek" to listOf("অনেক"),
        "beshi" to listOf("বেশি"),
        "kom" to listOf("কম"),
        "thik" to listOf("ঠিক"),
        "thak" to listOf("থাক"),
        "thaki" to listOf("থাকি"),
        "dhonnobad" to listOf("ধন্যবাদ"),
        "assalamu" to listOf("আসসালামু"),
        "alaikum" to listOf("আলাইকুম"),
        "salam" to listOf("সালাম"),
        "nomoshkar" to listOf("নমস্কার"),
        "shubho" to listOf("শুভ"),
        "shuvo" to listOf("শুভ"),
        "shokal" to listOf("সকাল"),
        "dupur" to listOf("দুপুর"),
        "bikal" to listOf("বিকাল"),
        "shondha" to listOf("সন্ধ্যা"),
        "rat" to listOf("রাত"),
        "aj" to listOf("আজ"),
        "ajke" to listOf("আজকে"),
        "kal" to listOf("কাল"),
        "din" to listOf("দিন"),
        "somoy" to listOf("সময়"),
        "shomoy" to listOf("সময়"),
        "ekhon" to listOf("এখন"),
        "tokhon" to listOf("তখন"),
        "kokhon" to listOf("কখন"),
        "ki" to listOf("কি", "কী"),
        "keno" to listOf("কেন"),
        "kobe" to listOf("কবে"),
        "kothay" to listOf("কোথায়"),
        "ke" to listOf("কে"),
        "kivabe" to listOf("কিভাবে", "কীভাবে"),
        "koto" to listOf("কত"),
        "kon" to listOf("কোন", "কোণ"),
        "kichu" to listOf("কিছু"),
        "kisu" to listOf("কিছু"),
        "shob" to listOf("সব"),
        "sob" to listOf("সব"),
        "shobai" to listOf("সবাই"),
        "sobai" to listOf("সবাই"),
        "ar" to listOf("আর"),
        "ebong" to listOf("এবং"),
        "kintu" to listOf("কিন্তু"),
        "tobe" to listOf("তবে"),
        "tai" to listOf("তাই"),
        "na" to listOf("না"),
        "haa" to listOf("হ্যাঁ"),
        "hya" to listOf("হ্যাঁ"),
        "ji" to listOf("জ্বি", "জি"),
        "bhai" to listOf("ভাই"),
        "vai" to listOf("ভাই"),
        "apu" to listOf("আপু"),
        "baba" to listOf("বাবা"),
        "ma" to listOf("মা"),
        "bon" to listOf("বোন"),
        "bondhu" to listOf("বন্ধু"),
        "bari" to listOf("বাড়ি"),
        "basha" to listOf("বাসা"),
        "dhaka" to listOf("ঢাকা"),
        "chottogram" to listOf("চট্টগ্রাম"),
        "sylhet" to listOf("সিলেট"),
        "rajshahi" to listOf("রাজশাহী"),
        "khulna" to listOf("খুলনা"),
        "khabar" to listOf("খাবার"),
        "khabo" to listOf("খাবো"),
        "pani" to listOf("পানি"),
        "bhat" to listOf("ভাত"),
        "cha" to listOf("চা"),
        "jai" to listOf("যাই"),
        "jabo" to listOf("যাবো"),
        "jacchi" to listOf("যাচ্ছি"),
        "asho" to listOf("আসো"),
        "ashbo" to listOf("আসবো"),
        "dekhi" to listOf("দেখি"),
        "dekho" to listOf("দেখো"),
        "jani" to listOf("জানি"),
        "jano" to listOf("জানো"),
        "pari" to listOf("পারি"),
        "parbo" to listOf("পারবো"),
        "chai" to listOf("চাই"),
        "dao" to listOf("দাও"),
        "dibo" to listOf("দিবো"),
        "diye" to listOf("দিয়ে"),
        "bolo" to listOf("বলো"),
        "likhbo" to listOf("লিখবো"),
        "likhchi" to listOf("লিখছি"),
        "likhi" to listOf("লিখি"),
        "kaj" to listOf("কাজ"),
        "taka" to listOf("টাকা"),
        "boi" to listOf("বই"),
        "chobi" to listOf("ছবি"),
        "allah" to listOf("আল্লাহ"),
        "inshallah" to listOf("ইনশাআল্লাহ"),
        "mashallah" to listOf("মাশাআল্লাহ"),
        "alhamdulillah" to listOf("আলহামদুলিল্লাহ"),
        "dua" to listOf("দোয়া"),
        "sorry" to listOf("দুঃখিত", "সরি"),
        "android" to listOf("অ্যান্ড্রয়েড"),
        "keyboard" to listOf("কিবোর্ড"),
        "phone" to listOf("ফোন"),
        "mobile" to listOf("মোবাইল"),
        "app" to listOf("অ্যাপ"),
        "message" to listOf("মেসেজ"),
        "theme" to listOf("থিম"),
        "copy" to listOf("কপি"),
        "paste" to listOf("পেস্ট"),
        "settings" to listOf("সেটিংস")
    )

    private val enWords = listOf(
        "the", "and", "you", "that", "this", "with", "have", "from", "they", "would",
        "there", "their", "what", "about", "which", "when", "make", "like", "time", "just",
        "know", "take", "people", "into", "your", "good", "some", "could", "them", "other",
        "look", "only", "come", "think", "also", "back", "after", "work", "first", "well",
        "want", "because", "give", "most", "very", "hello", "thanks", "thank", "please", "sorry",
        "today", "tomorrow", "morning", "night", "evening", "bangla", "bangladesh", "dhaka",
        "android", "keyboard", "english", "language", "message", "phone", "mobile", "settings",
        "theme", "clipboard", "offline", "copy", "paste", "share", "save", "send", "call",
        "friend", "family", "home", "office", "school", "great", "awesome", "nice", "happy",
        "love", "help", "right", "okay", "sure", "ready", "working", "coming", "going", "later"
    )

    private val vowels = mapOf(
        "oo" to ("উ" to "ু"), "ee" to ("ঈ" to "ী"), "aa" to ("আ" to "া"),
        "oi" to ("ঐ" to "ৈ"), "OI" to ("ঐ" to "ৈ"),
        "ou" to ("ঔ" to "ৌ"), "OU" to ("ঔ" to "ৌ"),
        "au" to ("ঔ" to "ৌ"), "ai" to ("ঐ" to "ৈ"),
        "ri" to ("ঋ" to "ৃ"),
        "a" to ("আ" to "া"), "A" to ("আ" to "া"),
        "i" to ("ই" to "ি"), "I" to ("ঈ" to "ী"),
        "u" to ("উ" to "ু"), "U" to ("ঊ" to "ূ"),
        "e" to ("এ" to "ে"), "E" to ("এ" to "ে"),
        "o" to ("অ" to ""), "O" to ("ও" to "ো")
    )

    private val consonants = mapOf(
        "ksh" to "ক্ষ", "kh" to "খ", "Kh" to "খ", "gh" to "ঘ", "Gh" to "ঘ",
        "ch" to "চ", "Ch" to "ছ", "jh" to "ঝ", "Jh" to "ঝ",
        "Th" to "ঠ", "th" to "থ", "Dh" to "ঢ", "dh" to "ধ",
        "ph" to "ফ", "Ph" to "ফ", "bh" to "ভ", "Bh" to "ভ",
        "Sh" to "ষ", "sh" to "শ", "Rh" to "ঢ়", "rh" to "ড়",
        "NG" to "ঞ", "Ng" to "ঙ", "ng" to "ং",
        "k" to "ক", "K" to "ক", "g" to "গ", "G" to "গ",
        "c" to "চ", "C" to "ছ", "j" to "জ", "J" to "ঝ",
        "T" to "ট", "t" to "ত", "D" to "ড", "d" to "দ",
        "N" to "ণ", "n" to "ন", "p" to "প", "P" to "ফ",
        "f" to "ফ", "F" to "ফ", "b" to "ব", "B" to "ব",
        "v" to "ভ", "V" to "ভ", "m" to "ম", "M" to "ম",
        "z" to "য", "Z" to "্য", "r" to "র", "R" to "ড়",
        "l" to "ল", "L" to "ল", "S" to "শ", "s" to "স",
        "h" to "হ", "H" to "ঃ", "y" to "য়", "Y" to "য",
        "w" to "ও", "W" to "্ব", "q" to "ক", "Q" to "ক", "x" to "ক্স", "X" to "ক্স"
    )

    private val digits = mapOf(
        '0' to '০', '1' to '১', '2' to '২', '3' to '৩', '4' to '৪',
        '5' to '৫', '6' to '৬', '7' to '৭', '8' to '৮', '9' to '৯'
    )

    private val allTokens = (consonants.keys + vowels.keys).sortedByDescending { it.length }

    fun transliterate(raw: String): String {
        if (raw.isEmpty()) return ""
        bnDict[raw.lowercase()]?.firstOrNull()?.let { return it }

        val out = StringBuilder()
        var i = 0
        var afterConsonant = false

        while (i < raw.length) {
            val ch = raw[i]
            when {
                ch == '+' -> { out.append('্'); afterConsonant = false; i++; continue }
                ch == '^' -> { out.append('ঁ'); afterConsonant = false; i++; continue }
                ch == '.' -> { out.append('।'); afterConsonant = false; i++; continue }
                digits.containsKey(ch) -> { out.append(digits[ch]); afterConsonant = false; i++; continue }
            }

            val matched = allTokens.firstOrNull { raw.startsWith(it, i) }
            if (matched != null) {
                val v = vowels[matched]
                val c = consonants[matched]
                if (v != null) {
                    val text = when {
                        afterConsonant -> v.second
                        matched == "o" && i == 0 && raw.length == 1 -> "ও"
                        else -> v.first
                    }
                    out.append(text)
                    afterConsonant = false
                } else if (c != null) {
                    out.append(c)
                    afterConsonant = c !in setOf("ং", "ঃ", "ঁ", "ও")
                }
                i += matched.length
            } else {
                out.append(ch)
                afterConsonant = false
                i++
            }
        }
        return out.toString()
    }

    fun suggestBangla(buffer: String): List<String> {
        if (buffer.isEmpty()) return listOf("কি", "আচ্ছা", "তোমার")
        val lower = buffer.lowercase()
        val results = LinkedHashSet<String>()
        bnDict[lower]?.let { results.addAll(it) }
        val auto = transliterate(buffer)
        if (auto.isNotEmpty()) results.add(auto)
        for ((k, list) in bnDict) {
            if (k.startsWith(lower) && k != lower) {
                for (w in list) {
                    results.add(w)
                    if (results.size >= 4) break
                }
            }
            if (results.size >= 4) break
        }
        if (results.size < 3) results.add(buffer)
        return results.toList().take(3)
    }

    fun suggestEnglish(word: String): List<String> {
        if (word.isEmpty()) return listOf("Hello", "Thanks", "Okay")
        val lower = word.lowercase()
        val isCap = word[0].isUpperCase()
        val out = LinkedHashSet<String>()
        out.add(word)
        for (candidate in enWords) {
            if (candidate.startsWith(lower) && candidate != lower) {
                out.add(if (isCap) candidate.replaceFirstChar { it.uppercase() } else candidate)
                if (out.size >= 3) break
            }
        }
        return out.toList().take(3)
    }
}
`;

  const keyboardLayoutsKt = `package ${pkg}

data class KeyDef(
    val normal: String,
    val shift: String = normal,
    val hint: String = "",
    val alts: List<String> = emptyList()
)

data class ThemePalette(
    val id: String,
    val nameBn: String,
    val isDark: Boolean,
    val surface: String,
    val toolbar: String,
    val border: String,
    val keyBg: String,
    val keyPressed: String,
    val keyText: String,
    val fnKeyBg: String,
    val fnKeyText: String,
    val accent: String,
    val popupBg: String,
    val popupText: String,
    val hintText: String
)

object KeyboardLayouts {
    val themes = listOf(
        ThemePalette(
            id = "classic",
            nameBn = "ক্লাসিক ডার্ক",
            isDark = true,
            surface = "#1A1A1A",
            toolbar = "#262626",
            border = "#383838",
            keyBg = "#454545",
            keyPressed = "#5E5E5E",
            keyText = "#F2F2F2",
            fnKeyBg = "#262626",
            fnKeyText = "#E5E5E5",
            accent = "#066F61",
            popupBg = "#5C5C5C",
            popupText = "#FFFFFF",
            hintText = "#BDBDBD"
        ),
        ThemePalette(
            id = "daylight",
            nameBn = "ডেলাইট লাইট",
            isDark = false,
            surface = "#E9EDF2",
            toolbar = "#F4F6F9",
            border = "#CBD5E1",
            keyBg = "#FFFFFF",
            keyPressed = "#E2E8F0",
            keyText = "#0F172A",
            fnKeyBg = "#D4DCE6",
            fnKeyText = "#1E293B",
            accent = "#066F61",
            popupBg = "#0F172A",
            popupText = "#FFFFFF",
            hintText = "#64748B"
        ),
        ThemePalette(
            id = "slate",
            nameBn = "নাইট স্লেট",
            isDark = true,
            surface = "#121922",
            toolbar = "#161F2A",
            border = "#283546",
            keyBg = "#222D3B",
            keyPressed = "#334357",
            keyText = "#F1F5F9",
            fnKeyBg = "#1A2430",
            fnKeyText = "#CBD5E1",
            accent = "#0D9488",
            popupBg = "#F1F5F9",
            popupText = "#0F172A",
            hintText = "#94A3B8"
        ),
        ThemePalette(
            id = "emerald",
            nameBn = "পদ্মা সবুজ",
            isDark = true,
            surface = "#0A211F",
            toolbar = "#0D2825",
            border = "#15403B",
            keyBg = "#143734",
            keyPressed = "#1E524D",
            keyText = "#F0FDFA",
            fnKeyBg = "#0F2C29",
            fnKeyText = "#99F6E4",
            accent = "#14B8A6",
            popupBg = "#F0FDFA",
            popupText = "#042F2E",
            hintText = "#5EEAD4"
        ),
        ThemePalette(
            id = "paper",
            nameBn = "উষ্ণ কাগজ",
            isDark = false,
            surface = "#E7E1D6",
            toolbar = "#F3EFE7",
            border = "#CFC7B8",
            keyBg = "#FCFAF6",
            keyPressed = "#E9E2D5",
            keyText = "#1C1917",
            fnKeyBg = "#D8D0C3",
            fnKeyText = "#292524",
            accent = "#0F766E",
            popupBg = "#1C1917",
            popupText = "#FAFAF9",
            hintText = "#78716C"
        )
    )

    fun themeById(id: String): ThemePalette = themes.firstOrNull { it.id == id } ?: themes.first()

    val jatiyaRows = listOf(
        listOf(
            KeyDef("ঙ", "ং", "ং", listOf("ং")), KeyDef("য", "য়", "য়", listOf("য়")), KeyDef("ড", "ঢ", "ঢ", listOf("ঢ")), KeyDef("প", "ফ", "ফ", listOf("ফ")), KeyDef("ট", "ঠ", "ঠ", listOf("ঠ")),
            KeyDef("চ", "ছ", "ছ", listOf("ছ")), KeyDef("জ", "ঝ", "ঝ", listOf("ঝ", "জ্ঞ")), KeyDef("হ", "ঞ", "ঞ", listOf("ঞ", "ঃ")), KeyDef("গ", "ঘ", "ঘ", listOf("ঘ")), KeyDef("ড়", "ঢ়", "ঢ়", listOf("ঢ়"))
        ),
        listOf(
            KeyDef("ৃ", "ঋ", "ঋ", listOf("ঋ", "র্")), KeyDef("ু", "উ", "উ", listOf("উ", "ূ", "ঊ")), KeyDef("ি", "ই", "ই", listOf("ই", "ী", "ঈ")),
            KeyDef("া", "আ", "আ", listOf("আ", "অ")), KeyDef("্", "্", "", listOf("ৎ", "ঃ", "ঁ", "র্", "ক্ষ", "জ্ঞ", "৳")),
            KeyDef("ব", "ভ", "ভ", listOf("ভ")), KeyDef("ক", "খ", "খ", listOf("খ", "ক্ষ")), KeyDef("ত", "থ", "থ", listOf("থ", "ৎ")), KeyDef("দ", "ধ", "ধ", listOf("ধ"))
        ),
        listOf(
            KeyDef("্র", "্য", "্য", listOf("্য", "র্")), KeyDef("ো", "ও", "ও", listOf("ও", "ৌ", "ঔ")), KeyDef("ে", "এ", "এ", listOf("এ", "ৈ", "ঐ")),
            KeyDef("র", "ল", "ল", listOf("ল")), KeyDef("ন", "ণ", "ণ", listOf("ণ", "ঁ")), KeyDef("স", "ষ", "ষ", listOf("ষ")), KeyDef("ম", "শ", "শ", listOf("শ"))
        )
    )

    val probhatRows = listOf(
        listOf(
            KeyDef("দ", "ধ", "ধ", listOf("ধ")), KeyDef("ূ", "ঊ", "ঊ", listOf("ঊ")), KeyDef("ী", "ঈ", "ঈ", listOf("ঈ")), KeyDef("র", "ড়", "ড়", listOf("ড়", "ঢ়", "র্")), KeyDef("ট", "ঠ", "ঠ", listOf("ঠ")),
            KeyDef("এ", "ঐ", "ঐ", listOf("ঐ")), KeyDef("ু", "উ", "উ", listOf("উ")), KeyDef("ি", "ই", "ই", listOf("ই")), KeyDef("ও", "ঔ", "ঔ", listOf("ঔ")), KeyDef("প", "ফ", "ফ", listOf("ফ"))
        ),
        listOf(
            KeyDef("া", "অ", "অ", listOf("অ", "আ")), KeyDef("স", "ষ", "ষ", listOf("ষ")), KeyDef("ড", "ঢ", "ঢ", listOf("ঢ")), KeyDef("ত", "থ", "থ", listOf("থ", "ৎ")),
            KeyDef("গ", "ঘ", "ঘ", listOf("ঘ")), KeyDef("হ", "ঃ", "ঃ", listOf("ঃ")), KeyDef("জ", "ঝ", "ঝ", listOf("ঝ", "জ্ঞ")), KeyDef("ক", "খ", "খ", listOf("খ", "ক্ষ")), KeyDef("ল", "ং", "ং", listOf("ং", "ঙ"))
        ),
        listOf(
            KeyDef("য়", "য", "য", listOf("য", "্য")), KeyDef("শ", "ঢ়", "ঢ়", listOf("ঢ়")), KeyDef("চ", "ছ", "ছ", listOf("ছ")), KeyDef("আ", "ঋ", "ঋ", listOf("ঋ", "ৃ")),
            KeyDef("ব", "ভ", "ভ", listOf("ভ")), KeyDef("ন", "ণ", "ণ", listOf("ণ", "ঞ", "ঁ")), KeyDef("ম", "্", "্", listOf("্", "্র", "্য", "৳"))
        )
    )

    val phoneticRows = listOf(
        listOf(
            KeyDef("q", "Q", "ক"), KeyDef("w", "W", "্ব"), KeyDef("e", "E", "এ"), KeyDef("r", "R", "র"), KeyDef("t", "T", "ত/ট"),
            KeyDef("y", "Y", "য়"), KeyDef("u", "U", "উ"), KeyDef("i", "I", "ই"), KeyDef("o", "O", "ও/অ"), KeyDef("p", "P", "প")
        ),
        listOf(
            KeyDef("a", "A", "আ"), KeyDef("s", "S", "স/শ"), KeyDef("d", "D", "দ/ড"), KeyDef("f", "F", "ফ"), KeyDef("g", "G", "গ"),
            KeyDef("h", "H", "হ"), KeyDef("j", "J", "জ"), KeyDef("k", "K", "ক"), KeyDef("l", "L", "ল")
        ),
        listOf(
            KeyDef("z", "Z", "য"), KeyDef("x", "X", "ক্স"), KeyDef("c", "C", "চ"), KeyDef("v", "V", "ভ"),
            KeyDef("b", "B", "ব"), KeyDef("n", "N", "ন"), KeyDef("m", "M", "ম")
        )
    )

    val enRows = listOf(
        listOf(
            KeyDef("q", "Q", "1", listOf("1")), KeyDef("w", "W", "2", listOf("2")), KeyDef("e", "E", "3", listOf("3")), KeyDef("r", "R", "4", listOf("4")), KeyDef("t", "T", "5", listOf("5")),
            KeyDef("y", "Y", "6", listOf("6")), KeyDef("u", "U", "7", listOf("7")), KeyDef("i", "I", "8", listOf("8")), KeyDef("o", "O", "9", listOf("9")), KeyDef("p", "P", "0", listOf("0"))
        ),
        listOf(
            KeyDef("a", "A"), KeyDef("s", "S"), KeyDef("d", "D"), KeyDef("f", "F"), KeyDef("g", "G"),
            KeyDef("h", "H"), KeyDef("j", "J"), KeyDef("k", "K"), KeyDef("l", "L")
        ),
        listOf(
            KeyDef("z", "Z"), KeyDef("x", "X"), KeyDef("c", "C"), KeyDef("v", "V"),
            KeyDef("b", "B"), KeyDef("n", "N"), KeyDef("m", "M")
        )
    )

    val sym1Bn = listOf(
        listOf("১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "০"),
        listOf("৳", "।", "@", "#", "_", "-", "+", "(", ")"),
        listOf("*", "“", "”", ":", ";", "!", "?")
    )

    val sym1En = listOf(
        listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0"),
        listOf("@", "#", "৳", "_", "&", "-", "+", "(", ")"),
        listOf("*", "\\"", "'", ":", ";", "!", "?")
    )

    val sym2 = listOf(
        listOf("~", "\`", "|", "•", "√", "π", "÷", "×", "$", "€"),
        listOf("%", "^", "=", "{", "}", "\\\\", "/", "[", "]"),
        listOf("<", ">", "«", "»", "—", "…", "©")
    )

    val numRowBn = listOf("১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "০")
    val numRowEn = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0")

    val extraStrip = listOf("অ", "ঈ", "ঊ", "ঐ", "ঔ", "ী", "ূ", "ৈ", "ৌ", "র্", "ৎ", "ঃ", "ঁ", "ক্ষ", "জ্ঞ", "৳")

    val karToVowel = mapOf(
        "া" to "আ", "ি" to "ই", "ী" to "ঈ", "ু" to "উ", "ূ" to "ঊ",
        "ৃ" to "ঋ", "ে" to "এ", "ৈ" to "ঐ", "ো" to "ও", "ৌ" to "ঔ"
    )

    val defaultSnippets = listOf(
        "আসসালামু আলাইকুম, কেমন আছেন?",
        "অনেক ধন্যবাদ! খুব উপকার হলো।",
        "এখন একটু ব্যস্ত আছি, পরে কল করছি।",
        "শুভ সকাল! আজকের দিনটি সুন্দর কাটুক।",
        "Thanks for your message! I will reply shortly."
    )

    val emojiTabs = listOf(
        "মুখভঙ্গি" to listOf(
            "😀","😃","😄","😁","😆","😅","🤣","😂","🙂","😊",
            "😇","🥰","😍","🤩","😘","😎","🤔","😢","😭","😡",
            "😴","🥳","🥺","🙏","🤝","🤗","🙄","😬","😋","😜"
        ),
        "ভালোবাসা" to listOf(
            "❤️","🧡","💛","💚","💙","💜","🖤","🤍","💕","💖",
            "👍","👎","👌","✌️","🤞","👏","🙌","🤲","💪","👋",
            "🔥","✨","⭐","🌟","💯","🎉","💐","🌹","☀️","🌙"
        ),
        "দৈনন্দিন" to listOf(
            "🇧🇩","📱","💻","⌨️","📞","📧","💬","📝","📚","🏠",
            "🚗","⏰","📅","💰","🛒","🍚","☕","🍵","⚽","🏏",
            "✅","❌","⚠️","➡️","⬅️","⬆️","⬇️","🔗","📌","🎵"
        )
    )
}
`;

  const keyboardPrefsKt = `package ${pkg}

import android.content.Context

object KeyboardPrefs {
    private const val PREF = "bornomala_prefs"
    private const val KEY_THEME = "theme"
    private const val KEY_MODE = "default_mode"
    private const val KEY_NUM_ROW = "number_row"
    private const val KEY_HAPTICS = "haptics"
    private const val KEY_POPUP = "popup"
    private const val KEY_AUTO_SPACE = "auto_space"
    private const val KEY_HEIGHT = "key_height"

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE)

    fun getThemeId(ctx: Context): String = prefs(ctx).getString(KEY_THEME, "${defaultTheme}") ?: "${defaultTheme}"
    fun setThemeId(ctx: Context, id: String) { prefs(ctx).edit().putString(KEY_THEME, id).apply() }

    fun getDefaultMode(ctx: Context): String = prefs(ctx).getString(KEY_MODE, "${defaultModeEnum}") ?: "${defaultModeEnum}"
    fun setDefaultMode(ctx: Context, mode: String) { prefs(ctx).edit().putString(KEY_MODE, mode).apply() }

    fun showNumberRow(ctx: Context): Boolean = prefs(ctx).getBoolean(KEY_NUM_ROW, ${defaultNumberRow})
    fun setShowNumberRow(ctx: Context, v: Boolean) { prefs(ctx).edit().putBoolean(KEY_NUM_ROW, v).apply() }

    fun isHapticsEnabled(ctx: Context): Boolean = prefs(ctx).getBoolean(KEY_HAPTICS, ${defaultHaptics})
    fun setHapticsEnabled(ctx: Context, v: Boolean) { prefs(ctx).edit().putBoolean(KEY_HAPTICS, v).apply() }

    fun isPopupEnabled(ctx: Context): Boolean = prefs(ctx).getBoolean(KEY_POPUP, ${defaultPopup})
    fun setPopupEnabled(ctx: Context, v: Boolean) { prefs(ctx).edit().putBoolean(KEY_POPUP, v).apply() }

    fun isAutoSpace(ctx: Context): Boolean = prefs(ctx).getBoolean(KEY_AUTO_SPACE, ${defaultAutoSpace})
    fun setAutoSpace(ctx: Context, v: Boolean) { prefs(ctx).edit().putBoolean(KEY_AUTO_SPACE, v).apply() }

    fun getKeyHeight(ctx: Context): String = prefs(ctx).getString(KEY_HEIGHT, "${defaultHeight}") ?: "${defaultHeight}"
    fun setKeyHeight(ctx: Context, h: String) { prefs(ctx).edit().putString(KEY_HEIGHT, h).apply() }
}
`;

  const bornoMalaImeKt = `package ${pkg}

import android.Manifest
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.GradientDrawable
import android.inputmethodservice.InputMethodService
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.TypedValue
import android.view.Gravity
import android.view.KeyEvent
import android.view.MotionEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.PopupWindow
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.core.content.ContextCompat

class BornoMalaIME : InputMethodService() {

    enum class Mode { JATIYA, PROBHAT, PHONETIC, ENGLISH }
    enum class ShiftState { OFF, ONCE, CAPS }

    private var mode = Mode.${defaultModeEnum}
    private var lastBanglaMode = if (Mode.${defaultModeEnum} == Mode.ENGLISH) Mode.JATIYA else Mode.${defaultModeEnum}
    private var shiftState = ShiftState.OFF
    private var symbolPage = 0 // 0=letters, 1=sym1, 2=sym2
    private var showMore = false
    private var showEmoji = false
    private var showClipboard = false
    private var emojiTabIndex = 0
    private var lastShiftTap = 0L
    private var actionLabel = "↵"

    private class KeyBinding(val def: KeyDef, val main: TextView, val sub: TextView?, val hasHint: Boolean)

    private val composing = StringBuilder()
    private val handler = Handler(Looper.getMainLooper())
    private var backspaceRepeater: Runnable? = null
    private var previewPopup: PopupWindow? = null
    private var previewTextView: TextView? = null
    private var previewBgDrawable: GradientDrawable? = null
    private var previewLastIsWord = false
    private val dismissPreviewRunnable = Runnable { previewPopup?.dismiss() }
    private var altPopup: PopupWindow? = null
    private var altRowRef: LinearLayout? = null
    private var altItems: List<TextView> = emptyList()
    private var altValues: List<String> = emptyList()
    private var altActiveIndex = 0
    private var altHasSlid = false
    private var altThemeRef: ThemePalette? = null
    private var altKeyActive = false

    private var vibrator: Vibrator? = null
    private var clickEffect: VibrationEffect? = null
    private val colorCache = HashMap<String, Int>()
    private val trailingWordRegex = Regex("[A-Za-z]+\$")

    private var cachedThemeId = "${defaultTheme}"
    private var cachedKeyHeight = "${defaultHeight}"
    private var cachedShowNumRow = ${defaultNumberRow}
    private var cachedHaptics = ${defaultHaptics}
    private var cachedPopup = ${defaultPopup}
    private var cachedAutoSpace = ${defaultAutoSpace}
    private var lastBuiltSignature = ""

    private val keyBindings = mutableListOf<KeyBinding>()
    private var shiftButtonRef: TextView? = null
    private val suggestionViews = mutableListOf<TextView>()
    private val suggestionSeps = mutableListOf<View>()
    private var lastSuggestionWords: List<String> = emptyList()

    private var speechRecognizer: SpeechRecognizer? = null
    private var isVoiceListening = false
    private var voiceLangOverride: String? = null
    private var voiceStatusText = ""
    private var micButtonRef: TextView? = null

    private lateinit var rootContainer: LinearLayout
    private lateinit var suggestionRow: LinearLayout
    private lateinit var composingChip: TextView

    override fun onCreateInputView(): View {
        initVibrator()
        refreshPrefs()
        loadSavedMode()
        rootContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }
        rebuildKeyboard()
        return rootContainer
    }

    override fun onWindowShown() {
        super.onWindowShown()
        refreshPrefs()
        if (::rootContainer.isInitialized) {
            val sig = currentSignature()
            if (sig != lastBuiltSignature) {
                rebuildKeyboard()
            } else {
                updateSuggestionBar()
            }
        }
    }

    override fun onStartInput(attribute: EditorInfo?, restarting: Boolean) {
        super.onStartInput(attribute, restarting)
        composing.clear()
        val imeAction = (attribute?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
        actionLabel = when (imeAction) {
            EditorInfo.IME_ACTION_SEARCH -> "🔍"
            EditorInfo.IME_ACTION_SEND -> "➤"
            EditorInfo.IME_ACTION_GO -> "→"
            else -> "↵"
        }
        if (::rootContainer.isInitialized) {
            updateSuggestionBar()
        }
    }

    override fun onFinishInputView(finishingInput: Boolean) {
        super.onFinishInputView(finishingInput)
        stopVoiceListening()
        commitComposing()
        dismissPopups()
        stopBackspaceRepeat()
    }

    override fun onDestroy() {
        stopVoiceListening()
        speechRecognizer?.destroy()
        speechRecognizer = null
        super.onDestroy()
    }

    private fun initVibrator() {
        vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            clickEffect = VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK)
        }
    }

    private fun refreshPrefs() {
        cachedThemeId = KeyboardPrefs.getThemeId(this)
        cachedKeyHeight = KeyboardPrefs.getKeyHeight(this)
        cachedShowNumRow = KeyboardPrefs.showNumberRow(this)
        cachedHaptics = KeyboardPrefs.isHapticsEnabled(this)
        cachedPopup = KeyboardPrefs.isPopupEnabled(this)
        cachedAutoSpace = KeyboardPrefs.isAutoSpace(this)
    }

    private fun parsedColor(hex: String): Int = colorCache.getOrPut(hex) { Color.parseColor(hex) }

    private fun currentSignature(): String = "\$cachedThemeId|\$cachedKeyHeight|\$cachedShowNumRow|\$mode|\$symbolPage|\$showEmoji|\$showClipboard|\$showMore|\$actionLabel"

    private fun loadSavedMode() {
        mode = runCatching { Mode.valueOf(KeyboardPrefs.getDefaultMode(this)) }
            .getOrDefault(Mode.${defaultModeEnum})
    }

    private fun activeTheme(): ThemePalette = KeyboardLayouts.themeById(cachedThemeId)

    private fun keyHeightDp(): Int = when (cachedKeyHeight) {
        "compact" -> 46
        "tall" -> 58
        else -> 52
    }

    private fun toggleBanglaEnglish() {
        vibrate()
        commitComposing()
        symbolPage = 0
        shiftState = ShiftState.OFF
        showEmoji = false
        showClipboard = false
        if (mode == Mode.ENGLISH) {
            mode = if (lastBanglaMode == Mode.ENGLISH) Mode.JATIYA else lastBanglaMode
        } else {
            lastBanglaMode = mode
            mode = Mode.ENGLISH
        }
        rebuildKeyboard()
    }

    private fun rebuildKeyboard() {
        if (!::rootContainer.isInitialized) return
        dismissPopups()
        val theme = activeTheme()
        val isBangla = mode != Mode.ENGLISH
        val kh = keyHeightDp()

        lastBuiltSignature = currentSignature()
        keyBindings.clear()
        shiftButtonRef = null
        micButtonRef = null
        suggestionViews.clear()
        suggestionSeps.clear()
        lastSuggestionWords = emptyList()

        rootContainer.removeAllViews()
        rootContainer.setBackgroundColor(parsedColor(theme.surface))
        rootContainer.setPadding(dp(3), 0, dp(3), dp(8))

        // Top Bar: [📋] [Suggestions] [⋯]
        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.parseColor(theme.toolbar))
            setPadding(dp(4), dp(3), dp(4), dp(3))
        }

        val clipBtn = makeFlatIconButton("📋", 38, 16f, theme.fnKeyText) {
            vibrate()
            showClipboard = !showClipboard
            showEmoji = false
            rebuildKeyboard()
        }
        topBar.addView(clipBtn, LinearLayout.LayoutParams(dp(40), dp(38)))

        composingChip = TextView(this).apply {
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            setTextColor(Color.parseColor(theme.accent))
            setPadding(dp(6), 0, dp(4), 0)
            visibility = View.GONE
        }
        topBar.addView(composingChip, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(38)))

        suggestionRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
        }
        topBar.addView(suggestionRow, LinearLayout.LayoutParams(0, dp(38), 1f))

        val micBtn = TextView(this).apply {
            text = "🎤"
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            setTextColor(parsedColor(if (isVoiceListening) "#FFFFFF" else theme.fnKeyText))
            background = if (isVoiceListening) roundedRect(theme.accent, theme.accent, 8f) else null
            setOnClickListener {
                vibrate()
                toggleVoiceTyping()
            }
            setOnLongClickListener {
                vibrate()
                toggleVoiceLanguage()
                true
            }
        }
        micButtonRef = micBtn
        topBar.addView(micBtn, LinearLayout.LayoutParams(dp(38), dp(36)))

        val moreBtn = makeFlatIconButton("⋯", 38, 20f, theme.fnKeyText) {
            vibrate()
            showMore = !showMore
            showEmoji = false
            showClipboard = false
            rebuildKeyboard()
        }
        topBar.addView(moreBtn, LinearLayout.LayoutParams(dp(38), dp(38)))
        rootContainer.addView(topBar)

        updateSuggestionBar()

        // Hairline divider
        rootContainer.addView(View(this).apply { setBackgroundColor(Color.parseColor(theme.border)) },
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(1)))

        // Extra conjunct/vowel strip
        if (showMore && !showEmoji && !showClipboard) {
            val scroller = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false }
            val strip = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                setPadding(dp(2), dp(5), dp(2), dp(2))
            }
            KeyboardLayouts.extraStrip.forEach { ch ->
                val b = makeKeyView(KeyDef(ch), theme.fnKeyBg, theme.fnKeyText, theme.hintText, theme.border, 38, 16f, false, theme)
                strip.addView(b, LinearLayout.LayoutParams(dp(42), dp(38)).apply { marginEnd = dp(4) })
            }
            scroller.addView(strip)
            rootContainer.addView(scroller)
        }

        // Clipboard drawer
        if (showClipboard) {
            buildClipboardDrawer(theme)
            return
        }

        // Emoji drawer
        if (showEmoji) {
            buildEmojiDrawer(theme)
            return
        }

        // Optional Number Row
        if (cachedShowNumRow && symbolPage == 0) {
            val nums = if (isBangla) KeyboardLayouts.numRowBn else KeyboardLayouts.numRowEn
            val numRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                setPadding(0, dp(5), 0, dp(2))
            }
            nums.forEach { n ->
                val v = makeKeyView(KeyDef(n), theme.keyBg, theme.keyText, theme.hintText, theme.border, 36, 16f, false, theme)
                numRow.addView(v, LinearLayout.LayoutParams(0, dp(36), 1f).apply { setMargins(dp(2), 0, dp(2), 0) })
            }
            rootContainer.addView(numRow)
        } else {
            rootContainer.addView(View(this), LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(6)))
        }

        // Active Key Rows
        val rows: List<List<KeyDef>> = when (symbolPage) {
            1 -> (if (isBangla) KeyboardLayouts.sym1Bn else KeyboardLayouts.sym1En).map { r -> r.map { KeyDef(it) } }
            2 -> KeyboardLayouts.sym2.map { r -> r.map { KeyDef(it) } }
            else -> when (mode) {
                Mode.JATIYA -> KeyboardLayouts.jatiyaRows
                Mode.PROBHAT -> KeyboardLayouts.probhatRows
                Mode.PHONETIC -> KeyboardLayouts.phoneticRows
                Mode.ENGLISH -> KeyboardLayouts.enRows
            }
        }

        val isShifted = shiftState != ShiftState.OFF
        rows.forEachIndexed { rowIdx, keys ->
            val rowLayout = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER
                if (rowIdx == 1) setPadding(dp(14), 0, dp(14), dp(6))
                else setPadding(0, 0, 0, dp(6))
            }

            if (rowIdx == 2) {
                if (symbolPage == 0) {
                    val shiftBg = if (isShifted) theme.accent else theme.fnKeyBg
                    val shiftTextColor = if (isShifted) "#FFFFFF" else theme.fnKeyText
                    val shiftSymbol = when (shiftState) {
                        ShiftState.CAPS -> "⇪"
                        ShiftState.ONCE -> "⇧"
                        ShiftState.OFF -> "↑"
                    }
                    val shiftBtn = makeSimpleKey(shiftSymbol, shiftBg, shiftTextColor, theme.border, kh, 20f) {
                        vibrate()
                        val now = System.currentTimeMillis()
                        shiftState = when {
                            shiftState == ShiftState.ONCE && now - lastShiftTap < 350 -> ShiftState.CAPS
                            shiftState == ShiftState.OFF -> ShiftState.ONCE
                            else -> ShiftState.OFF
                        }
                        lastShiftTap = now
                        updateShiftUi(theme)
                    }
                    shiftButtonRef = shiftBtn
                    rowLayout.addView(shiftBtn, LinearLayout.LayoutParams(0, dp(kh), 1.45f).apply { setMargins(dp(2), 0, dp(2), 0) })
                } else {
                    val altSymLabel = if (symbolPage == 1) "=\\\\<" else (if (isBangla) "?১২৩" else "?123")
                    val altSymBtn = makeSimpleKey(altSymLabel, theme.fnKeyBg, theme.fnKeyText, theme.border, kh, 13f) {
                        vibrate()
                        symbolPage = if (symbolPage == 1) 2 else 1
                        rebuildKeyboard()
                    }
                    rowLayout.addView(altSymBtn, LinearLayout.LayoutParams(0, dp(kh), 1.45f).apply { setMargins(dp(2), 0, dp(2), 0) })
                }
            }

            keys.forEach { def ->
                val textSize = if (symbolPage == 0 && (mode == Mode.JATIYA || mode == Mode.PROBHAT)) 20f else 18f
                val v = makeKeyView(def, theme.keyBg, theme.keyText, theme.hintText, theme.border, kh, textSize, isShifted, theme)
                rowLayout.addView(v, LinearLayout.LayoutParams(0, dp(kh), 1f).apply { setMargins(dp(2), 0, dp(2), 0) })
            }

            if (rowIdx == 2) {
                val backBtn = makeBackspaceKey(theme, kh)
                rowLayout.addView(backBtn, LinearLayout.LayoutParams(0, dp(kh), 1.45f).apply { setMargins(dp(2), 0, dp(2), 0) })
            }
            rootContainer.addView(rowLayout)
        }

        // Bottom Row: [?১২৩] [☺] [,] [◀ জাতীয় ▶] [।] [↵]
        val bottom = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
        }

        val symBtnLabel = if (symbolPage == 0) (if (isBangla) "?১২৩" else "?123") else (if (isBangla) "কখগ" else "ABC")
        val symBtn = makeSimpleKey(symBtnLabel, theme.fnKeyBg, theme.fnKeyText, theme.border, kh - 2, 14f) {
            vibrate()
            symbolPage = if (symbolPage == 0) 1 else 0
            rebuildKeyboard()
        }
        bottom.addView(symBtn, LinearLayout.LayoutParams(0, dp(kh - 2), 1.45f).apply { setMargins(dp(2), 0, dp(2), 0) })

        val emojiBtn = makeSimpleKey("☺", theme.fnKeyBg, theme.fnKeyText, theme.border, kh - 2, 20f) {
            vibrate()
            showEmoji = true
            rebuildKeyboard()
        }
        bottom.addView(emojiBtn, LinearLayout.LayoutParams(0, dp(kh - 2), 1.05f).apply { setMargins(dp(2), 0, dp(2), 0) })

        val commaBtn = makeSimpleKey(",", theme.fnKeyBg, theme.fnKeyText, theme.border, kh - 2, 20f) { typeText(",") }
        bottom.addView(commaBtn, LinearLayout.LayoutParams(0, dp(kh - 2), 0.9f).apply { setMargins(dp(2), 0, dp(2), 0) })

        // Spacebar: single clean slide handler (Bangla ↔ English)
        val spaceLabel = when (mode) {
            Mode.JATIYA -> "জাতীয়"
            Mode.PROBHAT -> "প্রভাত"
            Mode.PHONETIC -> "ফনেটিক"
            Mode.ENGLISH -> "English"
        }
        val spaceMain = makeSpacebarView(spaceLabel, theme, kh - 2).apply {
            background = roundedRect(theme.keyBg, theme.border, 5f)
        }
        bottom.addView(spaceMain, LinearLayout.LayoutParams(0, dp(kh - 2), 4.0f).apply { setMargins(dp(2), 0, dp(2), 0) })

        val dotChar = if (isBangla) "।" else "."
        val dotBtn = makeSimpleKey(dotChar, theme.fnKeyBg, theme.fnKeyText, theme.border, kh - 2, 22f) { typeText(dotChar) }
        bottom.addView(dotBtn, LinearLayout.LayoutParams(0, dp(kh - 2), 0.9f).apply { setMargins(dp(2), 0, dp(2), 0) })

        val enterBtn = makeSimpleKey(actionLabel, theme.accent, "#FFFFFF", theme.accent, kh - 2, 20f) {
            vibrate()
            commitComposing()
            val ic = currentInputConnection ?: return@makeSimpleKey
            val action = (currentInputEditorInfo?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
            if (action == EditorInfo.IME_ACTION_SEARCH || action == EditorInfo.IME_ACTION_SEND || action == EditorInfo.IME_ACTION_GO) {
                ic.performEditorAction(action)
            } else {
                ic.commitText("\\n", 1)
            }
        }
        bottom.addView(enterBtn, LinearLayout.LayoutParams(0, dp(kh - 2), 1.45f).apply { setMargins(dp(2), 0, dp(2), 0) })

        rootContainer.addView(bottom)
    }

    private fun updateShiftUi(theme: ThemePalette) {
        val isShifted = shiftState != ShiftState.OFF
        shiftButtonRef?.apply {
            text = when (shiftState) {
                ShiftState.CAPS -> "⇪"
                ShiftState.ONCE -> "⇧"
                ShiftState.OFF -> "↑"
            }
            background = roundedRect(if (isShifted) theme.accent else theme.fnKeyBg, theme.border, 5f)
            setTextColor(parsedColor(if (isShifted) "#FFFFFF" else theme.fnKeyText))
        }
        for (b in keyBindings) {
            b.main.text = if (isShifted) b.def.shift else b.def.normal
            if (b.hasHint) {
                b.main.setPadding(0, if (isShifted) 0 else dp(6), 0, 0)
                b.sub?.visibility = if (isShifted) View.GONE else View.VISIBLE
            }
        }
    }

    private fun ensureSuggestionViews(theme: ThemePalette, count: Int) {
        if (suggestionViews.size == count) return
        suggestionRow.removeAllViews()
        suggestionViews.clear()
        suggestionSeps.clear()
        for (idx in 0 until count) {
            if (idx > 0) {
                val sep = View(this).apply { setBackgroundColor(parsedColor(theme.border)) }
                suggestionRow.addView(sep, LinearLayout.LayoutParams(dp(1), dp(20)))
                suggestionSeps.add(sep)
            }
            val tv = TextView(this).apply {
                gravity = Gravity.CENTER
                maxLines = 1
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
                setTextColor(parsedColor(theme.keyText))
                setOnClickListener {
                    val w = text?.toString() ?: ""
                    if (w.isNotEmpty()) {
                        vibrate()
                        pickSuggestion(w)
                    }
                }
            }
            suggestionRow.addView(tv, LinearLayout.LayoutParams(0, dp(38), 1f))
            suggestionViews.add(tv)
        }
    }

    private fun updateSuggestionBar() {
        if (!::suggestionRow.isInitialized) return
        val theme = activeTheme()

        val words = when {
            mode == Mode.PHONETIC -> PhoneticEngine.suggestBangla(composing.toString())
            mode == Mode.ENGLISH -> {
                val before = currentInputConnection?.getTextBeforeCursor(20, 0)?.toString() ?: ""
                val lastWord = trailingWordRegex.find(before)?.value ?: ""
                PhoneticEngine.suggestEnglish(lastWord)
            }
            else -> listOf("কি", "আচ্ছা", "তোমার")
        }

        if (isVoiceListening && voiceStatusText.isNotEmpty()) {
            composingChip.text = voiceStatusText
            composingChip.visibility = View.VISIBLE
        } else if (mode == Mode.PHONETIC && composing.isNotEmpty()) {
            composingChip.text = composing.toString()
            composingChip.visibility = View.VISIBLE
        } else if (composingChip.visibility != View.GONE) {
            composingChip.visibility = View.GONE
        }

        if (words == lastSuggestionWords && suggestionViews.size == words.size) return
        lastSuggestionWords = words
        ensureSuggestionViews(theme, words.size)
        for (i in words.indices) {
            suggestionViews[i].text = words[i]
        }
    }

    private fun pickSuggestion(word: String) {
        val ic = currentInputConnection ?: return
        val suffix = if (cachedAutoSpace) " " else ""
        if (mode == Mode.PHONETIC && composing.isNotEmpty()) {
            ic.commitText(word + suffix, 1)
            composing.clear()
        } else if (mode == Mode.ENGLISH) {
            val before = ic.getTextBeforeCursor(20, 0)?.toString() ?: ""
            val lastWord = trailingWordRegex.find(before)?.value ?: ""
            if (lastWord.isNotEmpty()) {
                ic.deleteSurroundingText(lastWord.length, 0)
            }
            ic.commitText(word + suffix, 1)
        } else {
            ic.commitText(word + suffix, 1)
        }
        updateSuggestionBar()
    }

    private fun buildClipboardDrawer(theme: ThemePalette) {
        val wrap = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(6), dp(6), dp(6), dp(6))
        }
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val title = TextView(this).apply {
            text = "ক্লিপবোর্ড ও কুইক স্ন্যাপ"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setTextColor(Color.parseColor(theme.keyText))
        }
        header.addView(title, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
        header.addView(makeSimpleKey("বন্ধ", theme.fnKeyBg, theme.fnKeyText, theme.border, 32, 12f) {
            showClipboard = false
            rebuildKeyboard()
        }, LinearLayout.LayoutParams(dp(58), dp(32)))
        wrap.addView(header, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(6) })

        val items = mutableListOf<String>()
        val cm = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
        val clipText = cm?.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString()?.trim()
        if (!clipText.isNullOrEmpty()) {
            items.add(clipText)
        }
        items.addAll(KeyboardLayouts.defaultSnippets)

        val scroll = ScrollView(this)
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        items.forEach { snippet ->
            val tv = TextView(this).apply {
                text = snippet
                maxLines = 2
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                setTextColor(Color.parseColor(theme.keyText))
                background = roundedRect(theme.keyBg, theme.border, 6f)
                setPadding(dp(12), dp(10), dp(12), dp(10))
                setOnClickListener {
                    vibrate()
                    commitComposing()
                    currentInputConnection?.commitText(snippet, 1)
                    showClipboard = false
                    rebuildKeyboard()
                }
            }
            list.addView(tv, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(5) })
        }
        scroll.addView(list)
        wrap.addView(scroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(200)))
        rootContainer.addView(wrap)
    }

    private fun buildEmojiDrawer(theme: ThemePalette) {
        val wrap = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(4), dp(6), dp(4), dp(6))
        }
        val tabRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        KeyboardLayouts.emojiTabs.forEachIndexed { idx, (label, _) ->
            val active = idx == emojiTabIndex
            val btn = makeSimpleKey(label, if (active) theme.accent else theme.fnKeyBg, if (active) "#FFFFFF" else theme.fnKeyText, theme.border, 34, 12f) {
                emojiTabIndex = idx
                rebuildKeyboard()
            }
            tabRow.addView(btn, LinearLayout.LayoutParams(0, dp(34), 1f).apply { setMargins(dp(2), 0, dp(2), dp(6)) })
        }
        val closeBtn = makeSimpleKey("কিবোর্ড", theme.fnKeyBg, theme.fnKeyText, theme.border, 34, 12f) {
            showEmoji = false
            rebuildKeyboard()
        }
        tabRow.addView(closeBtn, LinearLayout.LayoutParams(dp(64), dp(34)).apply { setMargins(dp(2), 0, dp(2), dp(6)) })
        wrap.addView(tabRow)

        val scroll = ScrollView(this)
        val grid = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val activeEmojis = KeyboardLayouts.emojiTabs[emojiTabIndex].second
        activeEmojis.chunked(6).forEach { chunk ->
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            chunk.forEach { em ->
                val b = makeSimpleKey(em, theme.surface, theme.keyText, theme.surface, 44, 24f, instant = false) {
                    vibrate()
                    commitComposing()
                    currentInputConnection?.commitText(em, 1)
                }
                r.addView(b, LinearLayout.LayoutParams(0, dp(44), 1f).apply { setMargins(dp(2), dp(2), dp(2), dp(2)) })
            }
            grid.addView(r)
        }
        scroll.addView(grid)
        wrap.addView(scroll, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(192)))
        rootContainer.addView(wrap)
    }

    private fun typeText(raw: String) {
        vibrate()
        val ic = currentInputConnection ?: return
        if (symbolPage == 0 && mode == Mode.PHONETIC && raw.length == 1 && (raw[0].isLetterOrDigit() || raw[0] == '+' || raw[0] == '^')) {
            composing.append(raw)
            ic.setComposingText(PhoneticEngine.transliterate(composing.toString()), 1)
            updateSuggestionBar()
        } else if (symbolPage == 0 && mode == Mode.JATIYA && KeyboardLayouts.karToVowel.containsKey(raw)) {
            val prev = ic.getTextBeforeCursor(1, 0)?.toString() ?: ""
            if (prev == "্") {
                ic.deleteSurroundingText(1, 0)
                ic.commitText(KeyboardLayouts.karToVowel[raw]!!, 1)
            } else {
                ic.commitText(raw, 1)
            }
        } else {
            commitComposing()
            ic.commitText(raw, 1)
            if (mode == Mode.ENGLISH) updateSuggestionBar()
        }
        if (shiftState == ShiftState.ONCE) {
            shiftState = ShiftState.OFF
            updateShiftUi(activeTheme())
        }
    }

    private fun handleBackspace() {
        vibrate()
        val ic = currentInputConnection ?: return
        if (mode == Mode.PHONETIC && composing.isNotEmpty()) {
            composing.deleteCharAt(composing.length - 1)
            if (composing.isEmpty()) {
                ic.commitText("", 1)
            } else {
                ic.setComposingText(PhoneticEngine.transliterate(composing.toString()), 1)
            }
            updateSuggestionBar()
        } else {
            ic.deleteSurroundingText(1, 0)
            if (mode == Mode.ENGLISH) updateSuggestionBar()
        }
    }

    private fun commitComposing() {
        if (composing.isNotEmpty()) {
            currentInputConnection?.commitText(PhoneticEngine.transliterate(composing.toString()), 1)
            composing.clear()
            updateSuggestionBar()
        }
    }

    private fun makeKeyView(
        def: KeyDef,
        bgHex: String,
        textHex: String,
        hintHex: String,
        borderHex: String,
        heightDp: Int,
        textSp: Float,
        isShifted: Boolean,
        theme: ThemePalette
    ): View {
        val label = if (isShifted) def.shift else def.normal
        val frame = FrameLayout(this).apply {
            background = roundedRect(bgHex, borderHex, 5f)
            isClickable = true
        }
        val hasHint = def.hint.isNotEmpty()
        val main = TextView(this).apply {
            text = label
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, textSp)
            setTextColor(parsedColor(textHex))
            if (hasHint && !isShifted) setPadding(0, dp(6), 0, 0)
        }
        frame.addView(main, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, dp(heightDp)))

        var subView: TextView? = null
        if (hasHint) {
            subView = TextView(this).apply {
                text = def.hint
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 9.5f)
                setTextColor(parsedColor(hintHex))
                setPadding(0, dp(3), dp(4), 0)
                visibility = if (isShifted) View.GONE else View.VISIBLE
            }
            frame.addView(subView, FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.TOP or Gravity.END))
        }

        if (symbolPage == 0 && heightDp >= 44) {
            keyBindings.add(KeyBinding(def, main, subView, hasHint))
        }

        val lowerNormal = def.normal.lowercase()
        val editShortcut = if (symbolPage == 0 && (mode == Mode.ENGLISH || mode == Mode.PHONETIC)) {
            when (lowerNormal) {
                "x" -> android.R.id.cut to "কাট"
                "c" -> android.R.id.copy to "কপি"
                "v" -> android.R.id.paste to "পেস্ট"
                else -> null
            }
        } else null

        val longPressAlts = if (def.alts.isNotEmpty()) def.alts
            else if (def.shift != def.normal) listOf(def.shift)
            else emptyList()

        val hasLongPress = editShortcut != null || longPressAlts.isNotEmpty()
        var longTriggered = false
        var longRunnable: Runnable? = null
        var downRawX = 0f

        frame.setOnTouchListener { v, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    dismissAltPopup()
                    v.scaleX = 0.96f
                    v.scaleY = 0.96f
                    v.alpha = 0.78f
                    longTriggered = false
                    altKeyActive = false
                    downRawX = event.rawX
                    val activeText = if (shiftState != ShiftState.OFF) def.shift else def.normal
                    if (!hasLongPress) {
                        // Zero-latency type directly on finger down
                        showKeyPreview(v, activeText, theme)
                        typeText(activeText)
                    } else {
                        val r = Runnable {
                            longTriggered = true
                            if (editShortcut != null) {
                                vibrate()
                                commitComposing()
                                val (actionId, popupLabel) = editShortcut
                                showKeyPreview(v, popupLabel, theme)
                                currentInputConnection?.performContextMenuAction(actionId)
                            } else if (longPressAlts.size == 1) {
                                val alt = longPressAlts[0]
                                showKeyPreview(v, alt, theme)
                                typeText(alt)
                            } else {
                                vibrate()
                                altKeyActive = true
                                altHasSlid = false
                                v.parent?.requestDisallowInterceptTouchEvent(true)
                                showAltPicker(v, longPressAlts, theme)
                            }
                        }
                        longRunnable = r
                        handler.postDelayed(r, if (editShortcut != null) 280L else 260L)
                    }
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    if (longTriggered && altKeyActive && altValues.isNotEmpty() && altPopup?.isShowing == true) {
                        if (!altHasSlid && kotlin.math.abs(event.rawX - downRawX) >= dp(8)) {
                            altHasSlid = true
                        }
                        updateAltHighlightByRawX(event.rawX)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    v.scaleX = 1f
                    v.scaleY = 1f
                    v.alpha = 1f
                    longRunnable?.let { handler.removeCallbacks(it) }
                    longRunnable = null
                    if (longTriggered && altKeyActive) {
                        altKeyActive = false
                        if (altHasSlid && altActiveIndex in altValues.indices) {
                            val chosen = altValues[altActiveIndex]
                            dismissAltPopup()
                            typeText(chosen)
                        }
                        // If user lifted straight up without sliding, keep non-focusable popup open so they can tap any alt
                    } else if (hasLongPress && !longTriggered) {
                        val activeText = if (shiftState != ShiftState.OFF) def.shift else def.normal
                        showKeyPreview(v, activeText, theme)
                        typeText(activeText)
                    }
                    true
                }
                MotionEvent.ACTION_CANCEL -> {
                    v.scaleX = 1f
                    v.scaleY = 1f
                    v.alpha = 1f
                    longRunnable?.let { handler.removeCallbacks(it) }
                    longRunnable = null
                    altKeyActive = false
                    true
                }
                else -> false
            }
        }
        return frame
    }

    private fun makeSimpleKey(
        label: String,
        bgHex: String,
        textHex: String,
        borderHex: String,
        heightDp: Int,
        textSp: Float,
        instant: Boolean = true,
        onClick: () -> Unit
    ): TextView {
        return TextView(this).apply {
            text = label
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, textSp)
            setTextColor(parsedColor(textHex))
            background = roundedRect(bgHex, borderHex, 5f)
            minHeight = dp(heightDp)
            if (instant) {
                setOnTouchListener { v, event ->
                    when (event.actionMasked) {
                        MotionEvent.ACTION_DOWN -> {
                            dismissAltPopup()
                            v.scaleX = 0.96f
                            v.scaleY = 0.96f
                            v.alpha = 0.78f
                            onClick()
                            true
                        }
                        MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                            v.scaleX = 1f
                            v.scaleY = 1f
                            v.alpha = 1f
                            true
                        }
                        else -> false
                    }
                }
            } else {
                setOnClickListener { onClick() }
            }
        }
    }

    private fun makeBackspaceKey(theme: ThemePalette, heightDp: Int): TextView {
        return TextView(this).apply {
            text = "⌫"
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 19f)
            setTextColor(Color.parseColor(theme.fnKeyText))
            background = roundedRect(theme.fnKeyBg, theme.border, 5f)
            minHeight = dp(heightDp)
            setOnTouchListener { _, event ->
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        dismissAltPopup()
                        handleBackspace()
                        startBackspaceRepeat()
                        true
                    }
                    MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                        stopBackspaceRepeat()
                        true
                    }
                    else -> false
                }
            }
        }
    }

    private fun makeSpacebarView(label: String, theme: ThemePalette, heightDp: Int): TextView {
        var downX = 0f
        var switched = false
        return TextView(this).apply {
            text = label
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            setTextColor(Color.parseColor(theme.keyText))
            minHeight = dp(heightDp)
            setOnTouchListener { v, event ->
                val threshold = dp(10).toFloat()
                when (event.actionMasked) {
                    MotionEvent.ACTION_DOWN -> {
                        dismissAltPopup()
                        v.parent?.requestDisallowInterceptTouchEvent(true)
                        downX = event.rawX
                        switched = false
                        true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        if (!switched) {
                            val delta = event.rawX - downX
                            v.translationX = delta.coerceIn(-dp(22).toFloat(), dp(22).toFloat())
                            if (kotlin.math.abs(delta) >= threshold) {
                                switched = true
                                v.translationX = 0f
                                toggleBanglaEnglish()
                            }
                        }
                        true
                    }
                    MotionEvent.ACTION_UP -> {
                        v.translationX = 0f
                        if (!switched) {
                            if (kotlin.math.abs(event.rawX - downX) >= threshold) {
                                toggleBanglaEnglish()
                            } else {
                                vibrate()
                                if (mode == Mode.PHONETIC && composing.isNotEmpty()) {
                                    val top = PhoneticEngine.suggestBangla(composing.toString()).firstOrNull()
                                        ?: PhoneticEngine.transliterate(composing.toString())
                                    currentInputConnection?.commitText("$top ", 1)
                                    composing.clear()
                                    updateSuggestionBar()
                                } else {
                                    currentInputConnection?.commitText(" ", 1)
                                }
                            }
                        }
                        true
                    }
                    MotionEvent.ACTION_CANCEL -> {
                        v.translationX = 0f
                        true
                    }
                    else -> false
                }
            }
        }
    }

    private fun makeFlatIconButton(label: String, heightDp: Int, textSp: Float, colorHex: String, onClick: () -> Unit): TextView {
        return TextView(this).apply {
            text = label
            gravity = Gravity.CENTER
            setTextSize(TypedValue.COMPLEX_UNIT_SP, textSp)
            setTextColor(Color.parseColor(colorHex))
            minHeight = dp(heightDp)
            setOnClickListener { onClick() }
        }
    }

    private fun showKeyPreview(anchor: View, label: String, theme: ThemePalette) {
        if (!cachedPopup) return
        handler.removeCallbacks(dismissPreviewRunnable)
        val isWord = label.length > 2
        val w = if (isWord) dp(74) else dp(44)
        val h = if (isWord) dp(38) else dp(48)
        val popup = previewPopup ?: run {
            val bg = roundedRect(theme.popupBg, theme.border, 8f)
            val tv = TextView(this).apply {
                gravity = Gravity.CENTER
                background = bg
            }
            previewBgDrawable = bg
            previewTextView = tv
            PopupWindow(tv, w, h, false).apply {
                isTouchable = false
                elevation = dp(6).toFloat()
            }.also { previewPopup = it }
        }
        val tv = previewTextView ?: return
        previewBgDrawable?.setColor(parsedColor(theme.popupBg))
        previewBgDrawable?.setStroke(dp(1), parsedColor(theme.border))
        tv.text = label
        tv.setTextColor(parsedColor(theme.popupText))
        if (previewLastIsWord != isWord) {
            previewLastIsWord = isWord
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, if (isWord) 14f else 24f)
            if (isWord) tv.setPadding(dp(12), 0, dp(12), 0) else tv.setPadding(0, 0, 0, 0)
            popup.width = w
            popup.height = h
        }
        val xOff = (anchor.width - w) / 2
        val yOff = -(anchor.height + h + dp(4))
        if (popup.isShowing) {
            popup.update(anchor, xOff, yOff, w, h)
        } else {
            popup.showAsDropDown(anchor, xOff, yOff)
        }
        handler.postDelayed(dismissPreviewRunnable, if (isWord) 360 else 110)
    }

    private fun updateAltItemStyles(activeIdx: Int) {
        val theme = altThemeRef ?: return
        altActiveIndex = activeIdx
        altItems.forEachIndexed { idx, tv ->
            val selected = idx == activeIdx
            tv.background = if (selected) roundedRect(theme.accent, theme.accent, 6f) else null
            tv.setTextColor(parsedColor(if (selected) "#FFFFFF" else theme.popupText))
        }
    }

    private fun updateAltHighlightByRawX(rawX: Float) {
        val row = altRowRef ?: return
        if (altItems.isEmpty()) return
        val loc = IntArray(2)
        row.getLocationOnScreen(loc)
        val relX = (rawX - loc[0]).coerceIn(0f, (row.width - 1).coerceAtLeast(1).toFloat())
        val step = row.width.toFloat() / altItems.size.coerceAtLeast(1)
        val idx = (relX / step).toInt().coerceIn(0, altItems.lastIndex)
        if (idx != altActiveIndex) {
            updateAltItemStyles(idx)
        }
    }

    private fun dismissAltPopup() {
        altPopup?.dismiss()
        altPopup = null
        altRowRef = null
        altItems = emptyList()
        altValues = emptyList()
        altKeyActive = false
        altHasSlid = false
    }

    private fun showAltPicker(anchor: View, alts: List<String>, theme: ThemePalette) {
        dismissPopups()
        if (alts.isEmpty()) return
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            background = roundedRect(theme.popupBg, theme.border, 8f)
            setPadding(dp(4), dp(4), dp(4), dp(4))
        }
        val views = mutableListOf<TextView>()
        alts.forEach { alt ->
            val tv = TextView(this).apply {
                text = alt
                gravity = Gravity.CENTER
                minWidth = dp(40)
                minHeight = dp(40)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 19f)
                setTextColor(parsedColor(theme.popupText))
                setPadding(dp(10), dp(6), dp(10), dp(6))
                setOnClickListener {
                    dismissAltPopup()
                    typeText(alt)
                }
            }
            row.addView(tv)
            views.add(tv)
        }
        row.measure(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED)
        val popW = row.measuredWidth
        val popH = row.measuredHeight
        altRowRef = row
        altItems = views
        altValues = alts
        altThemeRef = theme
        updateAltItemStyles(0)

        // Clamp horizontal position cleanly within screen width
        val loc = IntArray(2)
        anchor.getLocationOnScreen(loc)
        val screenW = resources.displayMetrics.widthPixels
        val desiredScreenX = loc[0] + (anchor.width - popW) / 2
        val clampedScreenX = desiredScreenX.coerceIn(dp(4), (screenW - popW - dp(4)).coerceAtLeast(dp(4)))
        val xOff = clampedScreenX - loc[0]
        val yOff = -(anchor.height + popH + dp(6))

        // CRITICAL: focusable MUST be false inside InputMethodService so it never steals focus or freezes the keyboard!
        altPopup = PopupWindow(row, popW, popH, false).apply {
            elevation = dp(8).toFloat()
            isTouchable = true
            isOutsideTouchable = true
            setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
            showAsDropDown(anchor, xOff, yOff)
        }
    }

    private fun dismissPopups() {
        handler.removeCallbacks(dismissPreviewRunnable)
        previewPopup?.dismiss()
        dismissAltPopup()
    }

    private fun startBackspaceRepeat() {
        stopBackspaceRepeat()
        val r = object : Runnable {
            override fun run() {
                handleBackspace()
                handler.postDelayed(this, 42)
            }
        }
        backspaceRepeater = r
        handler.postDelayed(r, 260)
    }

    private fun stopBackspaceRepeat() {
        backspaceRepeater?.let { handler.removeCallbacks(it) }
        backspaceRepeater = null
    }

    private fun roundedRect(colorHex: String, borderHex: String, radiusDp: Float): GradientDrawable {
        return GradientDrawable().apply {
            setColor(parsedColor(colorHex))
            setStroke(dp(1), parsedColor(borderHex))
            cornerRadius = dp(radiusDp)
        }
    }

    private fun vibrate() {
        if (!cachedHaptics) return
        val vib = vibrator ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val eff = clickEffect ?: VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK).also { clickEffect = it }
            vib.vibrate(eff)
        } else {
            @Suppress("DEPRECATION")
            vib.vibrate(8)
        }
    }

    private fun activeVoiceLang(): String {
        return voiceLangOverride ?: if (mode == Mode.ENGLISH) "en-US" else "bn-BD"
    }

    private fun toggleVoiceLanguage() {
        val next = if (activeVoiceLang() == "bn-BD") "en-US" else "bn-BD"
        voiceLangOverride = next
        val label = if (next == "bn-BD") "ভয়েস ভাষা: বাংলা" else "Voice language: English"
        Toast.makeText(this, label, Toast.LENGTH_SHORT).show()
        if (isVoiceListening) {
            stopVoiceListening()
            startVoiceListening()
        }
    }

    private fun updateMicButtonUi() {
        val theme = activeTheme()
        micButtonRef?.apply {
            text = if (isVoiceListening) "⏹" else "🎤"
            setTextColor(parsedColor(if (isVoiceListening) "#FFFFFF" else theme.fnKeyText))
            background = if (isVoiceListening) roundedRect(theme.accent, theme.accent, 8f) else null
        }
        updateSuggestionBar()
    }

    private fun toggleVoiceTyping() {
        if (isVoiceListening) {
            stopVoiceListening()
        } else {
            startVoiceListening()
        }
    }

    private fun startVoiceListening() {
        val hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        if (!hasMic) {
            Toast.makeText(this, "ভয়েস টাইপিংয়ের জন্য মাইক্রোফোন অনুমতি দিন", Toast.LENGTH_SHORT).show()
            val intent = Intent(this, SettingsActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                putExtra("request_mic", true)
            }
            runCatching { startActivity(intent) }
            return
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            Toast.makeText(this, "ফোনে Voice Recognition সার্ভিস পাওয়া যায়নি", Toast.LENGTH_SHORT).show()
            return
        }
        commitComposing()
        val lang = activeVoiceLang()
        val langShort = if (lang == "bn-BD") "বাংলা" else "EN"
        handler.post {
            runCatching {
                speechRecognizer?.destroy()
                val sr = SpeechRecognizer.createSpeechRecognizer(this)
                speechRecognizer = sr
                sr.setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        isVoiceListening = true
                        voiceStatusText = "শুনছি (\$langShort)..."
                        updateMicButtonUi()
                    }
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(rmsdB: Float) {}
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() {
                        voiceStatusText = "প্রসেস হচ্ছে..."
                        updateSuggestionBar()
                    }
                    override fun onError(error: Int) {
                        val msg = when (error) {
                            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "মাইক্রোফোন অনুমতি নেই"
                            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "ইন্টারনেট সংযোগ চেক করুন"
                            SpeechRecognizer.ERROR_AUDIO -> "অডিও সমস্যা হয়েছে"
                            SpeechRecognizer.ERROR_NO_MATCH -> "কথা বোঝা যায়নি, আবার বলুন"
                            else -> null
                        }
                        stopVoiceListening()
                        if (msg != null) Toast.makeText(this@BornoMalaIME, msg, Toast.LENGTH_SHORT).show()
                    }
                    override fun onResults(results: Bundle?) {
                        val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        val spoken = matches?.firstOrNull()?.trim().orEmpty()
                        stopVoiceListening()
                        if (spoken.isNotEmpty()) {
                            val out = if (cachedAutoSpace) "\$spoken " else spoken
                            currentInputConnection?.commitText(out, 1)
                        }
                    }
                    override fun onPartialResults(partialResults: Bundle?) {
                        val partial = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim().orEmpty()
                        if (partial.isNotEmpty()) {
                            voiceStatusText = partial.take(22)
                            updateSuggestionBar()
                        }
                    }
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
                val recIntent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang)
                    putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                    putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                }
                isVoiceListening = true
                voiceStatusText = "শুনছি (\$langShort)..."
                updateMicButtonUi()
                sr.startListening(recIntent)
            }.onFailure {
                stopVoiceListening()
                Toast.makeText(this, "ভয়েস টাইপিং চালু করা যায়নি", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun stopVoiceListening() {
        isVoiceListening = false
        voiceStatusText = ""
        runCatching {
            speechRecognizer?.stopListening()
            speechRecognizer?.cancel()
        }
        if (::rootContainer.isInitialized) {
            updateMicButtonUi()
        }
    }

    private fun dp(v: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()
    private fun dp(v: Float): Float =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics)
}
`;

  const settingsActivityKt = `package ${pkg}

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class SettingsActivity : AppCompatActivity() {

    private lateinit var themeRow: LinearLayout
    private lateinit var modeRow: LinearLayout
    private lateinit var heightRow: LinearLayout
    private lateinit var micPermBtn: Button
    private val micReqCode = 1001

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val scroll = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#F4F6F8"))
        }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(36))
        }

        val title = TextView(this).apply {
            text = "${appNameKt}"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 24f)
            setTextColor(Color.parseColor("#0F172A"))
        }
        root.addView(title)

        val subtitle = TextView(this).apply {
            text = "জাতীয়, ফনেটিক, প্রভাত ও English — থিম, ইমোজি ও ক্লিপবোর্ড সহ"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            setTextColor(Color.parseColor("#475569"))
            setPadding(0, dp(4), 0, dp(20))
        }
        root.addView(subtitle)

        val enableBtn = Button(this).apply {
            text = "১. কিবোর্ড চালু করুন (Enable Keyboard)"
            isAllCaps = false
            setTextColor(Color.WHITE)
            background = cardBg("#066F61", "#066F61", 10f)
            setOnClickListener { startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)) }
        }
        root.addView(enableBtn, matchParams(bottom = 10))

        val pickBtn = Button(this).apply {
            text = "২. ডিফল্ট কিবোর্ড হিসেবে বেছে নিন"
            isAllCaps = false
            setTextColor(Color.parseColor("#0F172A"))
            background = cardBg("#FFFFFF", "#CBD5E1", 10f)
            setOnClickListener {
                val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
                imm.showInputMethodPicker()
            }
        }
        root.addView(pickBtn, matchParams(bottom = 10))

        micPermBtn = Button(this).apply {
            isAllCaps = false
            setOnClickListener { requestMicPermissionIfNeeded() }
        }
        root.addView(micPermBtn, matchParams(bottom = 18))
        updateMicButtonState()

        if (intent?.getBooleanExtra("request_mic", false) == true) {
            requestMicPermissionIfNeeded()
        }

        val testLabel = sectionLabel("টাইপ করে পরীক্ষা করুন")
        root.addView(testLabel)
        val testBox = EditText(this).apply {
            hint = "এখানে ট্যাপ করে বাংলা বা English লিখুন..."
            setPadding(dp(14), dp(12), dp(14), dp(12))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            setTextColor(Color.parseColor("#0F172A"))
            background = cardBg("#FFFFFF", "#CBD5E1", 10f)
            minLines = 2
        }
        root.addView(testBox, matchParams(bottom = 22))

        root.addView(sectionLabel("কিবোর্ড থিম"))
        themeRow = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(themeRow, matchParams(bottom = 20))
        renderThemeOptions()

        root.addView(sectionLabel("ডিফল্ট লেআউট"))
        modeRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        root.addView(modeRow, matchParams(bottom = 20))
        renderModeOptions()

        root.addView(sectionLabel("কিবোর্ডের উচ্চতা"))
        heightRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        root.addView(heightRow, matchParams(bottom = 20))
        renderHeightOptions()

        root.addView(sectionLabel("সেটিংস"))
        root.addView(makeSwitch("নম্বর সারি দেখান (১-০ / 1-0)", KeyboardPrefs.showNumberRow(this)) {
            KeyboardPrefs.setShowNumberRow(this, it)
        })
        root.addView(makeSwitch("ভাইব্রেশন ফিডব্যাক", KeyboardPrefs.isHapticsEnabled(this)) {
            KeyboardPrefs.setHapticsEnabled(this, it)
        })
        root.addView(makeSwitch("কি পপআপ প্রিভিউ", KeyboardPrefs.isPopupEnabled(this)) {
            KeyboardPrefs.setPopupEnabled(this, it)
        })
        root.addView(makeSwitch("সাজেশনে অটো-স্পেস", KeyboardPrefs.isAutoSpace(this)) {
            KeyboardPrefs.setAutoSpace(this, it)
        })

        scroll.addView(root)
        setContentView(scroll)
    }

    private fun renderThemeOptions() {
        themeRow.removeAllViews()
        val current = KeyboardPrefs.getThemeId(this)
        KeyboardLayouts.themes.forEach { t ->
            val selected = t.id == current
            val item = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(12), dp(10), dp(12), dp(10))
                background = cardBg(if (selected) "#ECFDF5" else "#FFFFFF", if (selected) "#066F61" else "#E2E8F0", 10f)
                setOnClickListener {
                    KeyboardPrefs.setThemeId(this@SettingsActivity, t.id)
                    renderThemeOptions()
                }
            }
            val swatch = TextView(this).apply {
                background = cardBg(t.keyBg, t.border, 6f)
            }
            item.addView(swatch, LinearLayout.LayoutParams(dp(26), dp(26)).apply { marginEnd = dp(12) })
            val label = TextView(this).apply {
                text = t.nameBn + if (selected) "  ✓" else ""
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
                setTextColor(Color.parseColor("#0F172A"))
            }
            item.addView(label)
            themeRow.addView(item, matchParams(bottom = 8))
        }
    }

    private fun renderModeOptions() {
        modeRow.removeAllViews()
        val current = KeyboardPrefs.getDefaultMode(this)
        val options = listOf("JATIYA" to "জাতীয়", "PHONETIC" to "ফনেটিক", "PROBHAT" to "প্রভাত", "ENGLISH" to "EN")
        options.forEach { (id, label) ->
            val selected = id == current
            val btn = TextView(this).apply {
                text = label
                gravity = Gravity.CENTER
                setPadding(dp(6), dp(10), dp(6), dp(10))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                setTextColor(if (selected) Color.WHITE else Color.parseColor("#334155"))
                background = cardBg(if (selected) "#066F61" else "#FFFFFF", if (selected) "#066F61" else "#CBD5E1", 8f)
                setOnClickListener {
                    KeyboardPrefs.setDefaultMode(this@SettingsActivity, id)
                    renderModeOptions()
                }
            }
            modeRow.addView(btn, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { setMargins(dp(2), 0, dp(2), 0) })
        }
    }

    private fun renderHeightOptions() {
        heightRow.removeAllViews()
        val current = KeyboardPrefs.getKeyHeight(this)
        val options = listOf("compact" to "ছোট", "normal" to "মাঝারি", "tall" to "বড়")
        options.forEach { (id, label) ->
            val selected = id == current
            val btn = TextView(this).apply {
                text = label
                gravity = Gravity.CENTER
                setPadding(dp(6), dp(10), dp(6), dp(10))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                setTextColor(if (selected) Color.WHITE else Color.parseColor("#334155"))
                background = cardBg(if (selected) "#066F61" else "#FFFFFF", if (selected) "#066F61" else "#CBD5E1", 8f)
                setOnClickListener {
                    KeyboardPrefs.setKeyHeight(this@SettingsActivity, id)
                    renderHeightOptions()
                }
            }
            heightRow.addView(btn, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { setMargins(dp(2), 0, dp(2), 0) })
        }
    }

    private fun makeSwitch(label: String, checked: Boolean, onChange: (Boolean) -> Unit): Switch {
        return Switch(this).apply {
            text = label
            isChecked = checked
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            setTextColor(Color.parseColor("#0F172A"))
            setPadding(dp(4), dp(10), dp(4), dp(10))
            setOnCheckedChangeListener { _, isChecked -> onChange(isChecked) }
        }
    }

    private fun sectionLabel(label: String): TextView = TextView(this).apply {
        text = label
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
        setTextColor(Color.parseColor("#475569"))
        setPadding(0, dp(4), 0, dp(8))
    }

    private fun cardBg(fillHex: String, strokeHex: String, radiusDp: Float): GradientDrawable =
        GradientDrawable().apply {
            setColor(Color.parseColor(fillHex))
            setStroke(dp(1), Color.parseColor(strokeHex))
            cornerRadius = dp(radiusDp)
        }

    private fun matchParams(bottom: Int = 0): LinearLayout.LayoutParams =
        LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            bottomMargin = dp(bottom)
        }

    override fun onResume() {
        super.onResume()
        if (::micPermBtn.isInitialized) updateMicButtonState()
    }

    private fun hasMicPermission(): Boolean =
        ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    private fun updateMicButtonState() {
        val granted = hasMicPermission()
        micPermBtn.text = if (granted) "ভয়েস টাইপিং (মাইক্রোফোন) চালু আছে ✓" else "৩. ভয়েস টাইপিং অনুমতি দিন (বাংলা / English)"
        micPermBtn.setTextColor(if (granted) Color.parseColor("#065F46") else Color.parseColor("#0F172A"))
        micPermBtn.background = cardBg(if (granted) "#ECFDF5" else "#FFFFFF", if (granted) "#066F61" else "#CBD5E1", 10f)
    }

    private fun requestMicPermissionIfNeeded() {
        if (hasMicPermission()) {
            updateMicButtonState()
            Toast.makeText(this, "ভয়েস টাইপিং চালু আছে! কিবোর্ডের 🎤 আইকনে ট্যাপ করুন।", Toast.LENGTH_SHORT).show()
            return
        }
        ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.RECORD_AUDIO), micReqCode)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == micReqCode) {
            updateMicButtonState()
            val ok = grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED
            Toast.makeText(
                this,
                if (ok) "ভয়েস টাইপিং প্রস্তুত! এখন কিবোর্ডের 🎤 ট্যাপ করুন।" else "অনুমতি না দিলে ভয়েস টাইপিং কাজ করবে না",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun dp(v: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()
    private fun dp(v: Float): Float =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, resources.displayMetrics)
}
`;

  const githubActionsYml = `name: Build ${safeArtifactName} APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Prepare Android project
        shell: bash
        run: |
          if [ -f "app/build.gradle.kts" ]; then
            echo "Using existing Android project in repository root."
            BUILD_DIR="."
          else
            BUILD_DIR="android-build"
            rm -rf "$BUILD_DIR"
            mkdir -p "$BUILD_DIR/app/src/main/java/${pkgPath}" \\
              "$BUILD_DIR/app/src/main/res/xml" \\
              "$BUILD_DIR/app/src/main/res/values" \\
              "$BUILD_DIR/app/src/main/res/drawable" \\
              "$BUILD_DIR/app/src/main/res/mipmap-anydpi" \\
              "$BUILD_DIR/app/src/main/res/mipmap-anydpi-v26"
${makeHeredocStep('"$BUILD_DIR/settings.gradle.kts"', settingsGradleKts)}
${makeHeredocStep('"$BUILD_DIR/build.gradle.kts"', rootBuildGradleKts)}
${makeHeredocStep('"$BUILD_DIR/gradle.properties"', gradleProperties)}
${makeHeredocStep('"$BUILD_DIR/app/build.gradle.kts"', appBuildGradleKts)}
            : > "$BUILD_DIR/app/proguard-rules.pro"
${makeHeredocStep('"$BUILD_DIR/app/src/main/AndroidManifest.xml"', androidManifest)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/xml/method.xml"', methodXml)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/values/strings.xml"', stringsXml)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/values/themes.xml"', themesXml)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/drawable/ic_launcher_background.xml"', launcherBgXml)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/drawable/ic_launcher_foreground.xml"', launcherFgXml)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/mipmap-anydpi/ic_launcher.xml"', legacyIconXml)}
${makeHeredocStep('"$BUILD_DIR/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml"', adaptiveIconXml)}
${makeHeredocStep(`"$BUILD_DIR/app/src/main/java/${pkgPath}/PhoneticEngine.kt"`, phoneticEngineKt)}
${makeHeredocStep(`"$BUILD_DIR/app/src/main/java/${pkgPath}/KeyboardLayouts.kt"`, keyboardLayoutsKt)}
${makeHeredocStep(`"$BUILD_DIR/app/src/main/java/${pkgPath}/KeyboardPrefs.kt"`, keyboardPrefsKt)}
${makeHeredocStep(`"$BUILD_DIR/app/src/main/java/${pkgPath}/BornoMalaIME.kt"`, bornoMalaImeKt)}
${makeHeredocStep(`"$BUILD_DIR/app/src/main/java/${pkgPath}/SettingsActivity.kt"`, settingsActivityKt)}
          fi
          echo "BUILD_DIR=$BUILD_DIR" >> "$GITHUB_ENV"

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Android SDK
        shell: bash
        run: |
          SDK_ROOT="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          SDKMANAGER="$SDK_ROOT/cmdline-tools/latest/bin/sdkmanager"
          if [ ! -x "$SDKMANAGER" ]; then
            SDKMANAGER="$(find "$SDK_ROOT/cmdline-tools" -name sdkmanager -type f 2>/dev/null | sort -V | tail -n 1)"
          fi
          if [ -z "$SDKMANAGER" ] || [ ! -x "$SDKMANAGER" ]; then
            echo "sdkmanager not found under $SDK_ROOT"
            exit 1
          fi
          echo "ANDROID_HOME=$SDK_ROOT" >> "$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=$SDK_ROOT" >> "$GITHUB_ENV"
          set +o pipefail
          yes | "$SDKMANAGER" --sdk_root="$SDK_ROOT" --licenses > /dev/null 2>&1 || true
          set -o pipefail
          "$SDKMANAGER" --sdk_root="$SDK_ROOT" "platform-tools" "platforms;android-35" "build-tools;35.0.0"
          echo "sdk.dir=$SDK_ROOT" > "$BUILD_DIR/local.properties"

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Build Debug APK
        working-directory: \${{ env.BUILD_DIR }}
        run: gradle assembleDebug --no-daemon

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${safeArtifactName}-APK
          path: \${{ env.BUILD_DIR }}/app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30
`;

  const readmeMd = `# ${appNameSafe} — বাংলা ও ইংলিশ কিবোর্ড APK (GitHub Actions)

রিদমিক কিবোর্ডের মতো **জাতীয় (Jatiya)**, **ফনেটিক (Avro-style)**, **প্রভাত (Probhat)** ও **English** কিবোর্ড — থিম, ইমোজি, ক্লিপবোর্ড, নম্বর সারি ও ভাইব্রেশন সহ সম্পূর্ণ কার্যকর Android \`InputMethodService\`।

## কনফিগারেশন
- Package ID: \`${pkg}\`
- Version: \`${versionName}\` (${versionCode})
- Minimum Android API: \`${minSdk}\` (Target API \`35\`)
- Default Theme: \`${defaultTheme}\`
- Default Layout: \`${defaultModeEnum}\`

## উপায় ১: পিসি ছাড়াই ১ ফাইলে GitHub Actions APK তৈরি
1. GitHub-এ নতুন একটি রিপোজিটরি খুলুন।
2. **Add file → Create new file** ট্যাপ করে ফাইলের নাম দিন: \`.github/workflows/build-apk.yml\`
3. এই প্রজেক্টের \`.github/workflows/build-apk.yml\` কোডটি পেস্ট করে **Commit changes** দিন।
4. **Actions** ট্যাবে গিয়ে বিল্ড শেষ হলে **${safeArtifactName}-APK** ডাউনলোড করে আনজিপ করে \`app-debug.apk\` ইনস্টল করুন।

## উপায় ২: Android Studio দিয়ে APK তৈরি
1. ZIP আনজিপ করে Android Studio-তে **Open** করুন।
2. Gradle sync শেষ হলে **Build → Build Bundle(s) / APK(s) → Build APK(s)** ক্লিক করুন।

## ফোনে চালু করার নিয়ম
1. অ্যাপটি খুলে **১. কিবোর্ড চালু করুন (Enable Keyboard)** ট্যাপ করে অনুমতি দিন।
2. **২. ডিফল্ট কিবোর্ড হিসেবে বেছে নিন** ট্যাপ করে \`${appNameSafe}\` সিলেক্ট করুন।
`;

  const files: CodeSnippetFile[] = [
    { filename: '.github/workflows/build-apk.yml', label: 'GitHub Workflow', code: githubActionsYml },
    { filename: `app/src/main/java/${pkgPath}/BornoMalaIME.kt`, label: 'Kotlin IME', code: bornoMalaImeKt },
    { filename: `app/src/main/java/${pkgPath}/SettingsActivity.kt`, label: 'Settings App', code: settingsActivityKt },
    { filename: `app/src/main/java/${pkgPath}/KeyboardLayouts.kt`, label: 'Layouts ও Themes', code: keyboardLayoutsKt },
    { filename: `app/src/main/java/${pkgPath}/PhoneticEngine.kt`, label: 'ফনেটিক ইঞ্জিন', code: phoneticEngineKt },
    { filename: `app/src/main/java/${pkgPath}/KeyboardPrefs.kt`, label: 'Prefs', code: keyboardPrefsKt },
    { filename: 'app/src/main/AndroidManifest.xml', label: 'Manifest', code: androidManifest },
    { filename: 'app/src/main/res/xml/method.xml', label: 'IME Subtypes', code: methodXml },
    { filename: 'app/src/main/res/drawable/ic_launcher_foreground.xml', label: 'App Icon', code: launcherFgXml },
  ];

  const zipEntries: ZipEntry[] = [
    { path: `${safeArtifactName}/settings.gradle.kts`, content: settingsGradleKts },
    { path: `${safeArtifactName}/build.gradle.kts`, content: rootBuildGradleKts },
    { path: `${safeArtifactName}/gradle.properties`, content: gradleProperties },
    { path: `${safeArtifactName}/README.md`, content: readmeMd },
    { path: `${safeArtifactName}/.github/workflows/build-apk.yml`, content: githubActionsYml },
    { path: `${safeArtifactName}/app/build.gradle.kts`, content: appBuildGradleKts },
    { path: `${safeArtifactName}/app/proguard-rules.pro`, content: '' },
    { path: `${safeArtifactName}/app/src/main/AndroidManifest.xml`, content: androidManifest },
    { path: `${safeArtifactName}/app/src/main/res/xml/method.xml`, content: methodXml },
    { path: `${safeArtifactName}/app/src/main/res/values/strings.xml`, content: stringsXml },
    { path: `${safeArtifactName}/app/src/main/res/values/themes.xml`, content: themesXml },
    { path: `${safeArtifactName}/app/src/main/res/drawable/ic_launcher_background.xml`, content: launcherBgXml },
    { path: `${safeArtifactName}/app/src/main/res/drawable/ic_launcher_foreground.xml`, content: launcherFgXml },
    { path: `${safeArtifactName}/app/src/main/res/mipmap-anydpi/ic_launcher.xml`, content: legacyIconXml },
    { path: `${safeArtifactName}/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`, content: adaptiveIconXml },
    { path: `${safeArtifactName}/app/src/main/java/${pkgPath}/PhoneticEngine.kt`, content: phoneticEngineKt },
    { path: `${safeArtifactName}/app/src/main/java/${pkgPath}/KeyboardLayouts.kt`, content: keyboardLayoutsKt },
    { path: `${safeArtifactName}/app/src/main/java/${pkgPath}/KeyboardPrefs.kt`, content: keyboardPrefsKt },
    { path: `${safeArtifactName}/app/src/main/java/${pkgPath}/BornoMalaIME.kt`, content: bornoMalaImeKt },
    { path: `${safeArtifactName}/app/src/main/java/${pkgPath}/SettingsActivity.kt`, content: settingsActivityKt },
  ];

  return {
    packageId: pkg,
    safeArtifactName,
    workflowYml: githubActionsYml,
    files,
    zipEntries,
  };
}

const DEFAULT_BUNDLE = generateAndroidProjectFiles(DEFAULT_APK_CONFIG);

export const ANDROID_IME_FILES: CodeSnippetFile[] = DEFAULT_BUNDLE.files;

export function buildAndroidProjectZipEntries(config: ApkBuildConfig = DEFAULT_APK_CONFIG): ZipEntry[] {
  return generateAndroidProjectFiles(config).zipEntries;
}
