"""Real-ESRGAN (realesr-general-x4v3) inference, CPU, tiled, with denoise-strength blending."""
import os, torch, torch.nn as nn, torch.nn.functional as F, numpy as np
from PIL import Image

M = os.environ.get('SR_MODELS', 'models')  # realesr-general-x4v3.pth + realesr-general-wdn-x4v3.pth


class SRVGGNetCompact(nn.Module):
    def __init__(self, num_in_ch=3, num_out_ch=3, num_feat=64, num_conv=32, upscale=4):
        super().__init__()
        self.upscale = upscale
        self.body = nn.ModuleList()
        self.body.append(nn.Conv2d(num_in_ch, num_feat, 3, 1, 1))
        self.body.append(nn.PReLU(num_parameters=num_feat))
        for _ in range(num_conv):
            self.body.append(nn.Conv2d(num_feat, num_feat, 3, 1, 1))
            self.body.append(nn.PReLU(num_parameters=num_feat))
        self.body.append(nn.Conv2d(num_feat, num_out_ch * upscale * upscale, 3, 1, 1))
        self.upsampler = nn.PixelShuffle(upscale)

    def forward(self, x):
        out = x
        for m in self.body:
            out = m(out)
        out = self.upsampler(out)
        return out + F.interpolate(x, scale_factor=self.upscale, mode='nearest')


def load(dn):
    """dn: denoise strength 0..1 (0 keeps the most natural grain, 1 cleans most)."""
    a = torch.load(f'{M}/realesr-general-x4v3.pth', map_location='cpu', weights_only=True)['params']
    b = torch.load(f'{M}/realesr-general-wdn-x4v3.pth', map_location='cpu', weights_only=True)['params']
    sd = {k: dn * a[k] + (1 - dn) * b[k] for k in a}
    net = SRVGGNetCompact()
    net.load_state_dict(sd)
    net.eval()
    torch.set_num_threads(4)
    return net


@torch.inference_mode()
def upscale(net, im, tile=320, pad=16):
    x = torch.from_numpy(np.asarray(im.convert('RGB'), np.float32) / 255).permute(2, 0, 1)[None]
    _, _, H, W = x.shape
    out = torch.zeros(1, 3, H * 4, W * 4)
    for y0 in range(0, H, tile):
        for x0 in range(0, W, tile):
            y1, x1 = min(y0 + tile, H), min(x0 + tile, W)
            ya, xa = max(y0 - pad, 0), max(x0 - pad, 0)
            yb, xb = min(y1 + pad, H), min(x1 + pad, W)
            o = net(x[:, :, ya:yb, xa:xb])
            out[:, :, y0 * 4:y1 * 4, x0 * 4:x1 * 4] = o[:, :, (y0 - ya) * 4:(y0 - ya + y1 - y0) * 4, (x0 - xa) * 4:(x0 - xa + x1 - x0) * 4]
    o = (out[0].clamp(0, 1).permute(1, 2, 0).numpy() * 255 + 0.5).astype(np.uint8)
    return Image.fromarray(o)
