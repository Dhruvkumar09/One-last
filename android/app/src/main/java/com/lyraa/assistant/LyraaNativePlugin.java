package com.lyraa.assistant;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.hardware.camera2.CameraManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.AlarmClock;
import android.provider.Settings;
import android.view.KeyEvent;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LyraaNative")
public class LyraaNativePlugin extends Plugin {

    private void ok(PluginCall call) {
        JSObject result = new JSObject();
        result.put("ok", true);
        call.resolve(result);
    }

    private void fail(PluginCall call, String error) {
        JSObject result = new JSObject();
        result.put("ok", false);
        result.put("error", error);
        call.resolve(result);
    }

    /** Every intent leaves the WebView, so NEW_TASK is required. */
    private void launch(PluginCall call, Intent intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            ok(call);
        } catch (Exception e) {
            fail(call, e.getMessage() == null ? "No app can handle that" : e.getMessage());
        }
    }

    private void launchSettings(PluginCall call, String action) {
        launch(call, new Intent(action));
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        String pane = call.getString("pane", "main");
        String action;
        switch (pane == null ? "main" : pane) {
            case "wifi":
                action = Settings.ACTION_WIFI_SETTINGS;
                break;
            case "bluetooth":
                action = Settings.ACTION_BLUETOOTH_SETTINGS;
                break;
            case "battery":
                action = Intent.ACTION_POWER_USAGE_SUMMARY;
                break;
            case "apps":
                action = Settings.ACTION_APPLICATION_SETTINGS;
                break;
            case "sound":
                action = Settings.ACTION_SOUND_SETTINGS;
                break;
            case "display":
                action = Settings.ACTION_DISPLAY_SETTINGS;
                break;
            default:
                action = Settings.ACTION_SETTINGS;
        }
        launchSettings(call, action);
    }

    /** ACTION_DIAL only prefills; the user presses call. No CALL_PHONE permission. */
    @PluginMethod
    public void call(PluginCall call) {
        String number = call.getString("number", "");
        if (number == null || number.trim().isEmpty()) {
            fail(call, "No phone number given");
            return;
        }
        launch(call, new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", number, null)));
    }

    /** ACTION_SENDTO drafts only; the user presses send. No SEND_SMS permission. */
    @PluginMethod
    public void sms(PluginCall call) {
        String number = call.getString("number", "");
        String text = call.getString("text", "");
        if (number == null || number.trim().isEmpty()) {
            fail(call, "No recipient given");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_SENDTO, Uri.fromParts("smsto", number, null));
        intent.putExtra("sms_body", text == null ? "" : text);
        launch(call, intent);
    }

    @PluginMethod
    public void openCamera(PluginCall call) {
        launch(call, new Intent("android.media.action.STILL_IMAGE_CAMERA"));
    }

    @PluginMethod
    public void openGallery(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_VIEW);
        intent.setType("image/*");
        launch(call, intent);
    }

    @PluginMethod
    public void calculator(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_MAIN);
        intent.addCategory("android.intent.category.APP_CALCULATOR");
        launch(call, intent);
    }

    @PluginMethod
    public void alarm(PluginCall call) {
        Integer hour = call.getInt("hour", 7);
        Integer minute = call.getInt("minute", 0);
        String label = call.getString("label", "");
        Intent intent = new Intent(AlarmClock.ACTION_SET_ALARM);
        intent.putExtra(AlarmClock.EXTRA_HOUR, hour == null ? 7 : hour);
        intent.putExtra(AlarmClock.EXTRA_MINUTES, minute == null ? 0 : minute);
        if (label != null && !label.isEmpty()) intent.putExtra(AlarmClock.EXTRA_MESSAGE, label);
        launch(call, intent);
    }

    @PluginMethod
    public void timer(PluginCall call) {
        Integer seconds = call.getInt("seconds", 60);
        Intent intent = new Intent(AlarmClock.ACTION_SET_TIMER);
        intent.putExtra(AlarmClock.EXTRA_LENGTH, seconds == null ? 60 : seconds);
        intent.putExtra(AlarmClock.EXTRA_SKIP_UI, true);
        launch(call, intent);
    }
    @PluginMethod
    public void media(PluginCall call) {
        String action = call.getString("action", "toggle");
        int keyCode;
        switch (action == null ? "toggle" : action) {
            case "play":
                keyCode = KeyEvent.KEYCODE_MEDIA_PLAY;
                break;
            case "pause":
                keyCode = KeyEvent.KEYCODE_MEDIA_PAUSE;
                break;
            case "next":
                keyCode = KeyEvent.KEYCODE_MEDIA_NEXT;
                break;
            case "previous":
                keyCode = KeyEvent.KEYCODE_MEDIA_PREVIOUS;
                break;
            default:
                keyCode = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        }
        try {
            AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            long now = android.os.SystemClock.uptimeMillis();
            audio.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_DOWN, keyCode, 0));
            audio.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_UP, keyCode, 0));
            ok(call);
        } catch (Exception e) {
            fail(call, e.getMessage() == null ? "Media key failed" : e.getMessage());
        }
    }

    @PluginMethod
    public void volume(PluginCall call) {
        String direction = call.getString("direction", "up");
        Integer steps = call.getInt("steps", 1);
        int count = Math.max(1, Math.min(10, steps == null ? 1 : steps));
        try {
            AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            String dir = direction == null ? "up" : direction;
            if ("mute".equals(dir) || "unmute".equals(dir)) {
                audio.adjustStreamVolume(
                    AudioManager.STREAM_MUSIC,
                    "mute".equals(dir) ? AudioManager.ADJUST_MUTE : AudioManager.ADJUST_UNMUTE,
                    AudioManager.FLAG_SHOW_UI
                );
            } else {
                int adjust = "down".equals(dir) ? AudioManager.ADJUST_LOWER : AudioManager.ADJUST_RAISE;
                for (int i = 0; i < count; i++) {
                    audio.adjustStreamVolume(AudioManager.STREAM_MUSIC, adjust, AudioManager.FLAG_SHOW_UI);
                }
            }
            ok(call);
        } catch (Exception e) {
            fail(call, e.getMessage() == null ? "Volume change failed" : e.getMessage());
        }
    }

    @PluginMethod
    public void flashlight(PluginCall call) {
        Boolean on = call.getBoolean("on", Boolean.TRUE);
        try {
            CameraManager manager = (CameraManager) getContext().getSystemService(Context.CAMERA_SERVICE);
            String torchId = null;
            for (String id : manager.getCameraIdList()) {
                Boolean hasFlash = manager.getCameraCharacteristics(id)
                    .get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (Boolean.TRUE.equals(hasFlash)) {
                    torchId = id;
                    break;
                }
            }
            if (torchId == null) {
                fail(call, "This device has no flashlight");
                return;
            }
            manager.setTorchMode(torchId, Boolean.TRUE.equals(on));
            ok(call);
        } catch (Exception e) {
            fail(call, e.getMessage() == null ? "Flashlight unavailable" : e.getMessage());
        }
    }

    @PluginMethod
    public void requestIgnoreBatteryOptimization(PluginCall call) {
        String pkg = getContext().getPackageName();
        PowerManager power = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
        if (power != null && power.isIgnoringBatteryOptimizations(pkg)) {
            ok(call);
            return;
        }
        Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
        intent.setData(Uri.parse("package:" + pkg));
        launch(call, intent);
    }

    /**
     * Autostart lives in a different OEM activity on every skin, so try the known
     * ones in order and fall back to this app's settings page.
     */
    @PluginMethod
    public void openAutoStartSettings(PluginCall call) {
        String[][] candidates = {
            { "com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity" },
            { "com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity" },
            { "com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity" },
            { "com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity" },
            { "com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity" },
            { "com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity" },
            { "com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity" },
        };
        for (String[] candidate : candidates) {
            Intent intent = new Intent();
            intent.setComponent(new ComponentName(candidate[0], candidate[1]));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (getContext().getPackageManager().resolveActivity(intent, 0) != null) {
                launch(call, intent);
                return;
            }
        }
        Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        fallback.setData(Uri.parse("package:" + getContext().getPackageName()));
        launch(call, fallback);
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION);
        intent.setData(Uri.parse("package:" + getContext().getPackageName()));
        launch(call, intent);
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        launchSettings(call, Settings.ACTION_ACCESSIBILITY_SETTINGS);
    }

    /** V1 ships no AccessibilityService, so this is always false by design. */
    @PluginMethod
    public void isAccessibilityEnabled(PluginCall call) {
        JSObject result = new JSObject();
        result.put("value", false);
        call.resolve(result);
    }

    @PluginMethod
    public void startForegroundService(PluginCall call) {
        try {
            Intent intent = new Intent(getContext(), VoiceService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(intent);
            } else {
                getContext().startService(intent);
            }
            ok(call);
        } catch (Exception e) {
            fail(call, e.getMessage() == null ? "Could not start the service" : e.getMessage());
        }
    }

    @PluginMethod
    public void stopForegroundService(PluginCall call) {
        try {
            getContext().stopService(new Intent(getContext(), VoiceService.class));
        } catch (Exception ignored) {
            // Service was not running.
        }
        ok(call);
    }

    @PluginMethod
    public void setStatusBarStyle(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            ok(call);
            return;
        }
        activity.runOnUiThread(() -> {
            try {
                androidx.core.view.WindowInsetsControllerCompat controller =
                    androidx.core.view.WindowCompat.getInsetsController(
                        activity.getWindow(), activity.getWindow().getDecorView());
                controller.setAppearanceLightStatusBars("DARK".equals(call.getString("style", "LIGHT")));
            } catch (Exception ignored) {
                // Cosmetic only.
            }
        });
        ok(call);
    }

    @Override
    protected void handleOnResume() {
        notifyListeners("appInForeground", new JSObject());
    }

    @Override
    protected void handleOnPause() {
        notifyListeners("appInBackground", new JSObject());
    }
}
