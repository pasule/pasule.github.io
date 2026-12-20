import type { MusicPlayerConfig } from "../types/musicConfig";

const R2_AUDIO_BASE = "https://music.pasule.com/audio/";
const audioUrl = (filename: string) =>
	`${R2_AUDIO_BASE}${encodeURIComponent(filename)}`;

// 音乐播放器配置
export const musicPlayerConfig: MusicPlayerConfig = {
	// 禁用音乐播放器方法：
	// 模板默认侧边栏和导航栏两个都显示
	// 1. 侧边栏：在sidebarConfig.ts侧边栏配置把音乐组件enable设为false禁用即可
	// 2. 导航栏：在本配置文件把showInNavbar设为false禁用即可

	// 是否在导航栏显示音乐播放器入口
	showInNavbar: true,

	// 使用方式："meting" 使用 Meting API，"local" 使用自定义歌单（支持完整 https:// URL）
	mode: "local",

	// 默认音量 (0-1)
	volume: 0.7,

	// 播放模式：'list'=列表循环, 'one'=单曲循环, 'random'=随机播放
	playMode: "list",

	// 是否显启用歌词
	showLyrics: true,

	// Meting API 配置（备用：当 mode 切回 'meting' 时使用）
	meting: {
		// Meting API 地址（i-meto 网易云音频解析大面积 404，优先使用 injahow）
		api: "https://api.injahow.cn/meting/?server=:server&type=:type&id=:id",
		// 音乐平台：netease=网易云音乐, tencent=QQ音乐, kugou=酷狗音乐, xiami=虾米音乐, baidu=百度音乐
		server: "netease",
		// 类型：song=单曲, playlist=歌单, album=专辑, search=搜索, artist=艺术家
		type: "playlist",
		// 歌单/专辑/单曲 ID 或搜索关键词
		id: "18136304471",
		// 认证 token（可选）
		auth: "",
		// 备用 API 配置（当主 API 失败时使用）
		fallbackApis: [
			"https://api.i-meto.com/meting/api?server=:server&type=:type&id=:id&r=:r",
		],
	},

	// 自定义歌单配置（Cloudflare R2 + EdgeOne 国内加速 music.pasule.com）
	local: {
		playlist: [
			{
				name: "鹊引桥",
				artist: "hanser",
				url: audioUrl("hanser - 鹊引桥.mp3"),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "ロックな君とはお別れだ (与摇滚的你告别)",
				artist: "ツユ (TUYU)",
				url: audioUrl(
					"ツユ (TUYU) - ロックな君とはお別れだ (与摇滚的你告别).mp3",
				),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "あの夏に咲け (在那个夏天绽放)",
				artist: "ヨルシカ (Yorushika)",
				url: audioUrl(
					"ヨルシカ (Yorushika) - あの夏に咲け (在那个夏天绽放).mp3",
				),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "負け犬にアンコールはいらない (败犬不需要安可)",
				artist: "ヨルシカ (Yorushika)",
				url: audioUrl(
					"ヨルシカ (Yorushika) - 負け犬にアンコールはいらない (败犬不需要安可).mp3",
				),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "谎",
				artist: "双笙 (陈元汐) / 瞿子千 / 万物和声",
				url: audioUrl("双笙 (陈元汐) _ 瞿子千 _ 万物和声 - 谎.mp3"),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "回レ!雪月花 (旋转吧!雪月花) (小紫 ver_)",
				artist: "小仓唯 (おぐら ゆい)",
				url: audioUrl(
					"小仓唯 (おぐら ゆい) - 回レ!雪月花 (旋转吧!雪月花) (小紫 ver_).mp3",
				),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "天才",
				artist: "杨紫怡",
				url: audioUrl("杨紫怡 - 天才.mp3"),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "蒼の音階",
				artist: "涼海ネモ",
				url: audioUrl("涼海ネモ - 蒼の音階.mp3"),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "花满楼",
				artist: "许嵩",
				url: audioUrl("许嵩 - 花满楼.mp3"),
				cover: "/avatar.jpg",
				lrc: "",
			},
			{
				name: "大英雄",
				artist: "邵夷贝",
				url: audioUrl("邵夷贝 - 大英雄.mp3"),
				cover: "/avatar.jpg",
				lrc: "",
			},
		],
	},
};
