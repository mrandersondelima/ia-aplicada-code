# Comandos de exemplo do livro (seção 2.9).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 2.9.4 Áudio: Whisper e transcrição
ffmpeg -i reuniao.mp4 -vn -ac 1 -ar 16000 -b:a 48k reuniao.mp3                # extrai áudio mono, leve
ffmpeg -i reuniao.mp3 -f segment -segment_time 600 -c copy parte_%03d.mp3     # blocos de 10 min

# --- 2.9.5 Vídeo
ffmpeg -i video.mp4 -vf "fps=1/5,scale=768:-1" frames/f_%04d.jpg   # 1 frame a cada 5 s
ffmpeg -i video.mp4 -vn -ac 1 -ar 16000 audio.mp3
