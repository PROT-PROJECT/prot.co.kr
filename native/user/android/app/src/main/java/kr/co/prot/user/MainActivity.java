package kr.co.prot.user;

import android.os.Bundle;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import kr.co.prot.app.LocalApiRewrite;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        LocalApiRewrite.applyInDebugBuild(this);

        Bridge bridge = getBridge();
        if (bridge != null) {
            bridge.setWebViewClient(new PaymentWebViewClient(bridge));
        }
    }
}
