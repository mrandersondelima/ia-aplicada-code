# treinar_lora.py  (exemplo de estrutura; exige GPU e não foi executado aqui; adapte às versões instaladas)
import torch
from datasets import load_dataset
from peft import LoraConfig
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from trl import SFTConfig, SFTTrainer

MODELO = "org/modelo-aberto-instruct"   # escolha um modelo aberto, com licença compatível com o seu uso

tok = AutoTokenizer.from_pretrained(MODELO)

quant = BitsAndBytesConfig(                      # QLoRA: base congelada em 4 bits (NF4)
    load_in_4bit=True, bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16, bnb_4bit_use_double_quant=True,
)
modelo = AutoModelForCausalLM.from_pretrained(MODELO, quantization_config=quant, device_map="auto")

lora = LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05,       # escala = 32 / 16 = 2
    target_modules="all-linear", task_type="CAUSAL_LM",
)

# Arquivos gerados na seção 9.3: cada linha tem {"messages": [...]}
dados = load_dataset("json", data_files={"train": "dados/v1/treino.jsonl", "validation": "dados/v1/validacao.jsonl"})

cfg = SFTConfig(
    output_dir="saidas/extrator-lora-v1",
    num_train_epochs=2,
    per_device_train_batch_size=4, gradient_accumulation_steps=4,   # lote efetivo = 16
    learning_rate=2e-4, lr_scheduler_type="cosine", warmup_ratio=0.03,
    bf16=True, gradient_checkpointing=True,                          # economiza memória de ativações
    logging_steps=10, eval_strategy="steps", eval_steps=50, save_strategy="steps", save_steps=50,
    seed=42,
)

trainer = SFTTrainer(model=modelo, args=cfg, train_dataset=dados["train"], eval_dataset=dados["validation"],
                     peft_config=lora, processing_class=tok)
trainer.train()
trainer.save_model("saidas/extrator-lora-v1/adaptador")      # salva só o adaptador (poucas dezenas de MB)

# Para servir sem latência extra: recarregue o modelo base em 16 bits e funda o adaptador
#   from peft import PeftModel
#   base = AutoModelForCausalLM.from_pretrained(MODELO, torch_dtype=torch.bfloat16)
#   fundido = PeftModel.from_pretrained(base, "saidas/extrator-lora-v1/adaptador").merge_and_unload()
#   fundido.save_pretrained("saidas/extrator-v1-fundido"); tok.save_pretrained("saidas/extrator-v1-fundido")
