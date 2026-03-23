import { spawn } from 'child_process';
import * as path from 'path';
import { logger } from '../utils/logger';

export class PiperService {
  private piperBin: string;
  private modelPath: string;

  constructor() {
    this.piperBin = path.join(process.cwd(), 'data', 'models', 'piper', 'piper', 'piper');
    //this.modelPath = path.join(process.cwd(), 'data', 'models', 'piper', 'voices', 'es_ar', 'es_AR-daniela-high.onnx');
    this.modelPath = path.join(process.cwd(), 'data', 'models', 'piper', 'voices', 'es_es', 'es_ES-davefx-medium.onnx');
    //this.modelPath = path.join(process.cwd(), 'data', 'models', 'piper', 'voices', 'es_mx', 'es_MX-claude-high.onnx');
  }

  public async generateAudioBase64(text: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // Piper recibe por stdin y sacamos por stdout como archivo WAV
      const piperProcess = spawn(this.piperBin, [
        '-m', this.modelPath,
        '-f', '-' // -f - significa que saca el .wav directo por stdout
      ]);

      const chunks: Buffer[] = [];
      let errorOut = '';

      piperProcess.stdout.on('data', (data) => {
        chunks.push(Buffer.from(data));
      });

      piperProcess.stderr.on('data', (data) => {
        errorOut += data.toString();
      });

      piperProcess.on('close', (code) => {
        if (code !== 0) {
          logger.error(`❌ Error en Piper TTS (Código ${code}):\n${errorOut}`);
          return reject(new Error('Fallo al generar audio con Piper'));
        }
        
        // Juntamos todos los trozos del WAV y lo convertimos a Base64
        const fullBuffer = Buffer.concat(chunks);
        resolve(fullBuffer.toString('base64'));
      });

      // Pasamos el texto
      piperProcess.stdin.write(text + '\n');
      piperProcess.stdin.end();
    });
  }
}
