# Cadence Counter — R8 / ProGuard Keep Rules

# Preserve Capacitor plugin annotations and bridge entry points
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * {
    @com.getcapacitor.annotation.PluginMethod <methods>;
    public <init>();
}

# Explicitly keep Cadence Counter native volume keys plugin & MainActivity
-keep class app.cadence.counter.CadenceVolumeKeysPlugin {
    public *;
}
-keep class app.cadence.counter.MainActivity {
    public *;
}

# Preserve WebView JS interface callbacks used by Capacitor bridge
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
