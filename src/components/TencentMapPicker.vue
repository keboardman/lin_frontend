<template>
  <!-- 触发按钮区域 -->
  <div class="tmap-trigger" @click="open">
    <slot>
      <button type="button" class="tmap-btn">
        <span class="tmap-btn-icon">📍</span>
        <span class="tmap-btn-text">{{ displayText }}</span>
        <span v-if="modelValue?.name" class="tmap-btn-clear" @click.stop="clear">✕</span>
      </button>
    </slot>
  </div>

  <!-- 地图弹窗 -->
  <Teleport to="body">
    <Transition name="tmap-modal">
      <div v-if="visible" class="tmap-overlay" @click.self="close">
        <div class="tmap-modal">
          <!-- 头部 -->
          <div class="tmap-header">
            <span class="tmap-title">📍 选择地点</span>
            <button class="tmap-close" @click="close">✕</button>
          </div>

          <!-- 搜索栏 -->
          <div class="tmap-search-bar">
            <div class="tmap-search-wrap">
              <span class="tmap-search-icon">🔍</span>
              <input
                ref="searchInputRef"
                v-model="keyword"
                class="tmap-search-input"
                placeholder="搜索地点名称..."
                @keydown.enter="doSearch"
                @input="onInput"
              />
              <button v-if="keyword" class="tmap-search-clear" @click="clearKeyword">✕</button>
            </div>
            <button class="tmap-search-btn" @click="doSearch">搜索</button>
          </div>

          <!-- 搜索结果列表 -->
          <div v-if="searchResults.length" class="tmap-results">
            <div
              v-for="(r, i) in searchResults"
              :key="i"
              class="tmap-result-item"
              :class="{ active: selectedResult === i }"
              @click="selectResult(r, i)"
            >
              <div class="tmap-result-name">{{ r.name }}</div>
              <div class="tmap-result-addr">{{ r.address }}</div>
            </div>
          </div>

          <!-- 地图容器 -->
          <div ref="mapContainerRef" class="tmap-map" />

          <!-- 底部 -->
          <div class="tmap-footer">
            <div class="tmap-selected-info">
              <template v-if="picked">
                <span class="tmap-picked-name">{{ picked.name }}</span>
                <span class="tmap-picked-addr">{{ picked.address }}</span>
              </template>
              <span v-else class="tmap-hint">点击地图或搜索选择地点</span>
            </div>
            <button class="tmap-confirm-btn" :disabled="!picked" @click="confirm">确认</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'

export interface PickedLocation {
  name: string
  city: string
  address: string
  lat: number
  lng: number
}

const props = defineProps<{
  modelValue?: PickedLocation | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: PickedLocation | null): void
}>()

const AMAP_KEY = 'c9e9f5b3d25d8c8b4eaf0f454a09899d'
const AMAP_SEC = '864fae98b103c50e9bd6ef841691f7a9'

const visible = ref(false)
const keyword = ref('')
const searchResults = ref<any[]>([])
const selectedResult = ref(-1)
const picked = ref<PickedLocation | null>(null)
const mapContainerRef = ref<HTMLDivElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)

let mapInst: any = null
let markerInst: any = null
let placeSearch: any = null
let geocoder: any = null
let inputTimer: ReturnType<typeof setTimeout> | null = null

const displayText = computed(() => props.modelValue?.name || '选择地点')

// ── 加载高德地图 JS API 2.0 ──────────────────────────────────────
function loadAMapSDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).AMap) { resolve(); return }

    // 注入安全密钥（必须在 SDK 加载前设置）
    ;(window as any)._AMapSecurityConfig = { securityJsCode: AMAP_SEC }

    if (document.getElementById('amap-sdk')) {
      const t = setInterval(() => {
        if ((window as any).AMap) { clearInterval(t); resolve() }
      }, 80)
      return
    }

    const script = document.createElement('script')
    script.id = 'amap-sdk'
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}&plugin=AMap.PlaceSearch,AMap.Geocoder`
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('高德地图加载失败'))
    document.head.appendChild(script)
  })
}

// ── 初始化地图 ───────────────────────────────────────────────────
async function initMap() {
  await loadAMapSDK()
  const AMap = (window as any).AMap

  const centerLng = props.modelValue?.lng || 114.0579
  const centerLat = props.modelValue?.lat || 22.5431

  mapInst = new AMap.Map(mapContainerRef.value, {
    zoom: props.modelValue?.lat ? 15 : 12,
    center: [centerLng, centerLat],
    viewMode: '2D',
    resizeEnable: true
  })

  // 插件
  geocoder = new AMap.Geocoder({ radius: 500, extensions: 'base' })
  placeSearch = new AMap.PlaceSearch({ pageSize: 8, pageIndex: 1, extensions: 'base' })

  // 回填已有值
  if (props.modelValue?.lat) {
    placeMarker([centerLng, centerLat], props.modelValue)
    picked.value = { ...props.modelValue }
  }

  // 点击地图 → 逆地理编码
  mapInst.on('click', (e: any) => {
    const { lng, lat } = e.lnglat
    reverseGeocode(lng, lat)
  })
}

// ── 放置标记 ─────────────────────────────────────────────────────
function placeMarker(lnglat: [number, number], info: PickedLocation) {
  if (markerInst) {
    markerInst.setPosition(lnglat)
  } else {
    const AMap = (window as any).AMap
    markerInst = new AMap.Marker({ position: lnglat, map: mapInst })
  }
  picked.value = info
}

// ── 逆地理编码 ───────────────────────────────────────────────────
function reverseGeocode(lng: number, lat: number) {
  geocoder.getAddress([lng, lat], (status: string, result: any) => {
    if (status === 'complete' && result.regeocode) {
      const r = result.regeocode
      const pois = r.pois || []
      const info: PickedLocation = {
        name: pois[0]?.name || r.formattedAddress,
        city: r.addressComponent?.city || r.addressComponent?.province || '',
        address: r.formattedAddress,
        lat,
        lng
      }
      placeMarker([lng, lat], info)
      mapInst.panTo([lng, lat])
    } else {
      placeMarker([lng, lat], { name: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, city: '', address: '', lat, lng })
    }
  })
}

// ── 关键词搜索 ───────────────────────────────────────────────────
function doSearch() {
  if (!keyword.value.trim() || !placeSearch) return
  placeSearch.search(keyword.value, (status: string, result: any) => {
    if (status === 'complete' && result.poiList?.pois) {
      searchResults.value = result.poiList.pois
      selectedResult.value = -1
    } else {
      searchResults.value = []
    }
  })
}

function onInput() {
  if (inputTimer) clearTimeout(inputTimer)
  inputTimer = setTimeout(() => {
    if (keyword.value.trim()) doSearch()
    else searchResults.value = []
  }, 350)
}

function clearKeyword() {
  keyword.value = ''
  searchResults.value = []
}

// ── 选中搜索结果 ─────────────────────────────────────────────────
function selectResult(r: any, idx: number) {
  selectedResult.value = idx
  keyword.value = r.name
  searchResults.value = []
  const lng = r.location.lng
  const lat = r.location.lat
  mapInst.panTo([lng, lat])
  mapInst.setZoom(16)
  placeMarker([lng, lat], {
    name: r.name,
    city: r.cityname || r.pname || '',
    address: r.address || r.name,
    lat,
    lng
  })
}

// ── 弹窗控制 ─────────────────────────────────────────────────────
async function open() {
  picked.value = props.modelValue ? { ...props.modelValue } : null
  keyword.value = ''
  searchResults.value = []
  visible.value = true
  await nextTick()
  await nextTick()
  initMap()
  setTimeout(() => searchInputRef.value?.focus(), 300)
}

function close() {
  visible.value = false
  cleanupMap()
}

function confirm() {
  if (!picked.value) return
  emit('update:modelValue', { ...picked.value })
  close()
}

function clear() {
  emit('update:modelValue', null)
}

function cleanupMap() {
  if (markerInst) { markerInst.setMap(null); markerInst = null }
  if (mapInst) { mapInst.destroy(); mapInst = null }
  placeSearch = null
  geocoder = null
}

watch(visible, (v) => { if (!v) cleanupMap() })
</script>

<style scoped>
/* ── 触发按钮 ── */
.tmap-trigger { width: 100%; }
.tmap-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #e5deff;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
  color: #555;
  transition: border-color 0.2s, box-shadow 0.2s;
  text-align: left;
}
.tmap-btn:hover { border-color: #a855f7; box-shadow: 0 0 0 2px rgba(168,85,247,0.1); }
.tmap-btn-text { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tmap-btn-clear {
  font-size: 12px; color: #bbb; padding: 2px 4px; border-radius: 4px; line-height: 1;
}
.tmap-btn-clear:hover { background: #f3f4f6; color: #666; }

/* ── 遮罩 ── */
.tmap-overlay {
  position: fixed; inset: 0; z-index: 99999;
  background: rgba(0,0,0,0.45);
  display: flex; align-items: center; justify-content: center;
  padding: 16px;
}

/* ── 弹窗 ── */
.tmap-modal {
  background: #fff;
  border-radius: 16px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0,0,0,0.25);
}

/* ── 头部 ── */
.tmap-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #f0ebff;
}
.tmap-title { font-size: 16px; font-weight: 700; color: #4c1d95; }
.tmap-close {
  width: 28px; height: 28px; border-radius: 8px;
  border: none; background: #f5f3ff; cursor: pointer;
  font-size: 13px; color: #888;
  display: flex; align-items: center; justify-content: center;
}
.tmap-close:hover { background: #ede9fe; color: #555; }

/* ── 搜索栏 ── */
.tmap-search-bar { display: flex; gap: 8px; padding: 12px 16px 8px; }
.tmap-search-wrap { flex: 1; position: relative; display: flex; align-items: center; }
.tmap-search-icon { position: absolute; left: 10px; font-size: 14px; pointer-events: none; }
.tmap-search-input {
  width: 100%; padding: 8px 32px 8px 32px;
  border: 1.5px solid #e5deff; border-radius: 8px;
  font-size: 14px; outline: none; transition: border-color 0.2s; color: #333;
}
.tmap-search-input:focus { border-color: #a855f7; }
.tmap-search-clear {
  position: absolute; right: 8px; font-size: 12px; color: #bbb;
  background: none; border: none; cursor: pointer; padding: 2px;
}
.tmap-search-btn {
  padding: 0 16px; border-radius: 8px; border: none; cursor: pointer;
  background: linear-gradient(135deg, #f472b6, #a855f7);
  color: #fff; font-size: 14px; font-weight: 600;
  white-space: nowrap; transition: opacity 0.2s;
}
.tmap-search-btn:hover { opacity: 0.88; }

/* ── 搜索结果 ── */
.tmap-results {
  max-height: 180px; overflow-y: auto;
  margin: 0 16px;
  border-radius: 8px;
  border: 1px solid #ede9fe;
  background: #fff;
}
.tmap-result-item {
  padding: 8px 12px; cursor: pointer; border-bottom: 1px solid #faf5ff;
  transition: background 0.15s;
}
.tmap-result-item:last-child { border-bottom: none; }
.tmap-result-item:hover, .tmap-result-item.active { background: #faf5ff; }
.tmap-result-name { font-size: 14px; font-weight: 600; color: #333; }
.tmap-result-addr { font-size: 12px; color: #999; margin-top: 2px; }

/* ── 地图 ── */
.tmap-map {
  flex: 1; min-height: 280px;
  margin: 8px 16px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #ede9fe;
}

/* ── 底部 ── */
.tmap-footer {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 16px 14px;
  border-top: 1px solid #f0ebff;
  gap: 12px;
}
.tmap-selected-info {
  flex: 1; display: flex; flex-direction: column; gap: 1px; overflow: hidden;
}
.tmap-hint { font-size: 13px; color: #bbb; }
.tmap-picked-name { font-size: 14px; font-weight: 600; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tmap-picked-addr { font-size: 12px; color: #888; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tmap-confirm-btn {
  padding: 8px 20px; border-radius: 10px; border: none; cursor: pointer;
  background: linear-gradient(135deg, #f472b6, #a855f7);
  color: #fff; font-size: 14px; font-weight: 600;
  transition: opacity 0.2s; white-space: nowrap; flex-shrink: 0;
}
.tmap-confirm-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.tmap-confirm-btn:not(:disabled):hover { opacity: 0.88; }

/* ── 弹窗动画 ── */
.tmap-modal-enter-active { animation: tmapIn 0.22s cubic-bezier(0.34, 1.4, 0.64, 1); }
.tmap-modal-leave-active { animation: tmapIn 0.16s ease-in reverse; }
@keyframes tmapIn {
  from { opacity: 0; transform: scale(0.94) translateY(12px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
</style>
