const { createApp, onMounted, ref } = Vue

const app = createApp({
    setup() {
        // Habilita e desabilita temporariamente a compra de figuras
        const canBuy = ref(true)
        // Créditos disponíveis para comprar figuras
        const credits = ref(0)
        // Figuras disponíveis para comprar
        const stickers = ref([])
        // Álbum que contém as figuras adquiridas
        const album = ref([])
        // Registra quantidade total de figuras adquiridas
        const totalStickers = ref(0)
        // Registra quantidade de figuras repetidas
        const duplicateStickers = ref(0)
        // Registra se o álbum foi completado
        const albumCompleted = ref(false)
        // Um Toast que exibe mensagens de aviso, informação, erro ou sucesso
        const toast = PrimeVue.useToast()
        // Função que exibe as mensagens
        const showMessage = (severity, summary, detail, life=2000) => {
            toast.add({severity, summary, detail, life})
        }

        // Carrega o JSON com as informações das figuras e gera créditos aleatórios
        onMounted(() => {
            loadStickers()
            credits.value = randomCredits()
        })

        // Embaralha as figuras e seleciona 10 como já adquiridas no álbum
        const loadStickers = async () => {
            try {
                const res = await fetch("./stickers.json")
                const json = await res.json()                
                stickers.value = json.map(item => {
                    const file = item.url.split("/").pop().replace(".png", "")
                    const description = file.charAt(0).toUpperCase() + file.slice(1)
                    return {
                        ...item,
                        bought: false,
                        description
                    }
                }).sort(() => Math.random() - 0.5)
                album.value = json.map(item => {
                    const file = item.url.split("/").pop().replace(".png", "")
                    const description = file.charAt(0).toUpperCase() + file.slice(1)
                    return {
                        ...item,
                        description,
                        bought: false
                    }
                }).sort(() => Math.random() - 0.5)                
                const indices = new Set()
                while(indices.size < 10) {
                    const randomIndex = Math.floor(Math.random() * album.value.length)
                    indices.add(randomIndex)
                }
                indices.forEach(i => { album.value[i].bought = true })
                totalStickers.value = indices.size
            }
            catch(error) {
                console.log(error)
            }
        }

        // Gera um valor aleatório para os créditos entre 200 e 300, sempre múltiplo de 10
        const randomCredits = () => {
            const min = 200
            const max = 300
            const step = 10
            const range = Math.floor((max - min) / step) + 1
            const randomIndex = Math.floor(Math.random() * range)
            return min + randomIndex * step
        }

        // Compra uma figurinha se houver créditos disponíveis e exibe mensagens conforme a situação
        const buySticker = (id) => {
            try {                
                if(credits.value <= 0) {
                    showMessage("error", "Mensagem", "Não há mais créditos para comprar figurinhas")
                    return
                }
                if(canBuy.value) {                    
                    const sticker = stickers.value.find(item => item.id === id)
                    if(!sticker) return
                    if(sticker.bought) {
                        showMessage("error", "Mensagem", "Essa figurinha já foi adquirida")
                        return
                    }
                    sticker.bought = true
                    canBuy.value = false
                    credits.value -= 10
                    totalStickers.value++                    
                    const albumItem = album.value.find(item => item.id === id)            
                    if(albumItem) {
                        if(!albumItem.bought) {
                            albumItem.bought = true
                            showMessage("info", "Mensagem", "Figurinha comprada com sucesso")
                        }
                        else {
                            duplicateStickers.value++
                            showMessage("warn", "Mensagem", "Você comprou uma figurinha repetida")
                        }
                    }
                    if(!albumCompleted.value) {
                        if(album.value.every(item => item.bought)) {
                            albumCompleted.value = true
                            showMessage("success", "Mensagem", "Você adquiriu todas as figurinhas do álbum. Parabéns!", 5000)
                        }
                    }
                }
            }
            finally {
                setTimeout(() => {
                    canBuy.value = true
                }, 1000)
            }
        }

        return { canBuy, credits, stickers, album, totalStickers, duplicateStickers, albumCompleted, buySticker }

    }
})

app.use(PrimeVue.Config, {
    theme: {
        preset: PrimeUIX.Themes.Lara
    }
})

app.component("p-panel", PrimeVue.Panel)
app.component("p-toast", PrimeVue.Toast)
app.component("p-tag", PrimeVue.Tag)
app.component("p-card", PrimeVue.Card)
app.component("p-image", PrimeVue.Image)
app.directive("tooltip", PrimeVue.Tooltip)
app.use(PrimeVue.ToastService)
app.mount("#app")