package app.cadence.counter;

import android.os.Bundle;
import android.view.KeyEvent;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private volatile boolean volumeKeysInterceptEnabled = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(CadenceVolumeKeysPlugin.class);
        super.onCreate(savedInstanceState);
    }

    public void setVolumeKeysInterceptEnabled(boolean enabled) {
        this.volumeKeysInterceptEnabled = enabled;
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int keyCode = event.getKeyCode();
        if (
            volumeKeysInterceptEnabled &&
            (keyCode == KeyEvent.KEYCODE_VOLUME_UP || keyCode == KeyEvent.KEYCODE_VOLUME_DOWN)
        ) {
            int action = event.getAction();
            if (action == KeyEvent.ACTION_DOWN) {
                if (event.getRepeatCount() == 0 && bridge != null) {
                    String direction = (keyCode == KeyEvent.KEYCODE_VOLUME_UP) ? "up" : "down";
                    bridge.triggerWindowJSEvent(
                        "cadenceVolumeKey",
                        "{\"direction\":\"" + direction + "\"}"
                    );
                }
                return true;
            }
            if (action == KeyEvent.ACTION_UP) {
                return true;
            }
        }
        return super.dispatchKeyEvent(event);
    }
}
