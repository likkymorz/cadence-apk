# Keep Cadence JS bridge interface intact
-keepclassmembers class com.cadence.music.MainActivity$CadenceBridge {
    @android.webkit.JavascriptInterface <methods>;
}
