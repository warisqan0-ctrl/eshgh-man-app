import React, { useMemo, useState } from 'react';
import { Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';

const initialPosts = [
  {
    id: 1,
    name: 'داکتر',
    handle: '@doctor',
    time: '۲۰ دقیقه پیش',
    text: 'گاهی یک لبخند ساده، تمام خستگی‌های روز را از بین می‌برد. ❤️',
    likes: 128,
    comments: 18,
    liked: false,
    avatar: '🌸',
  },
  {
    id: 2,
    name: 'انجینر',
    handle: '@engineer',
    time: '۱ ساعت پیش',
    text: 'به عشق من خوش آمدید! اینجا جایی برای دوستی، خاطره‌سازی و شریک‌کردن لحظه‌های قشنگ است. 💗',
    likes: 96,
    comments: 12,
    liked: false,
    avatar: '😊',
  },
  {
    id: 3,
    name: 'زندگی زیباست',
    handle: '@life',
    time: '۳ ساعت پیش',
    text: 'آدم‌های خوب، آرامش‌های کوچک زندگی‌اند. قدرشان را بدانیم. 🌷',
    likes: 74,
    comments: 9,
    liked: false,
    avatar: '🌿',
  },
];

const initialStories = [
  { name: 'داستان من', emoji: '➕' },
  { name: 'داکتر', emoji: '🌸' },
  { name: 'انجینر', emoji: '😊' },
  { name: 'دوستان', emoji: '💫' },
  { name: 'خاطرات', emoji: '🌷' },
];

const tabs = ['خانه', 'جستجو', 'ایجاد پست', 'پیام‌ها', 'پروفایل'];

export default function App() {
  const [tab, setTab] = useState('خانه');
  const [posts, setPosts] = useState(initialPosts);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);

  const chooseCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('اجازه کمره لازم است', 'برای گرفتن عکس، اجازه دسترسی به کمره را فعال کنید.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      setSelectedMedia({ uri: asset.uri, name: asset.fileName || 'camera-photo.jpg', type: 'image' });
    }
  };

  const chooseGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('اجازه گالری لازم است', 'برای انتخاب عکس، اجازه دسترسی به گالری را فعال کنید.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      setSelectedMedia({ uri: asset.uri, name: asset.fileName || 'gallery-photo.jpg', type: 'image' });
    }
  };

  const chooseFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      setSelectedMedia({ uri: asset.uri, name: asset.name, type: 'file', mimeType: asset.mimeType });
    }
  };

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (post) =>
        post.text.toLowerCase().includes(q) ||
        post.name.toLowerCase().includes(q) ||
        post.handle.toLowerCase().includes(q)
    );
  }, [posts, search]);

  const toggleLike = (id) => {
    setPosts((old) =>
      old.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  };

  const addPost = () => {
    const value = draft.trim();
    if (!value && !selectedMedia) {
      Alert.alert('پست خالی است', 'لطفاً متن، عکس یا فایلی برای نشر انتخاب کنید.');
      return;
    }
    const newPost = {
      id: Date.now(),
      name: 'کاربر جدید',
      handle: '@myprofile',
      time: 'همین حالا',
      text: value,
      media: selectedMedia,
      likes: 0,
      comments: 0,
      liked: false,
      avatar: '💗',
    };
    setPosts((old) => [newPost, ...old]);
    setDraft('');
    setSelectedMedia(null);
    setTab('خانه');
  };

  const renderPost = (post) => (
    <View key={post.id} style={styles.post}>
      <View style={styles.postHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{post.avatar}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{post.name}</Text>
          <Text style={styles.muted}>
            {post.handle} · {post.time}
          </Text>
        </View>
        <Text style={styles.more}>•••</Text>
      </View>
      <Text style={styles.postText}>{post.text}</Text>
      {post.media?.type === 'image' && <Image source={{ uri: post.media.uri }} style={styles.postImage} resizeMode="cover" />}
      {post.media?.type === 'file' && <Text style={styles.fileAttachment}>📎 {post.media.name}</Text>}
      <View style={styles.postActions}>
        <TouchableOpacity
          style={styles.action}
          onPress={() => toggleLike(post.id)}
          activeOpacity={0.7}
        >
          <Text style={[styles.actionText, post.liked && styles.liked]}>
            {post.liked ? '❤️' : '♡'} {post.likes}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.action}
          onPress={() =>
            Alert.alert('دیدگاه‌ها', 'بخش دیدگاه‌ها در نسخه بعدی فعال می‌شود.')
          }
          activeOpacity={0.7}
        >
          <Text style={styles.actionText}>💬 {post.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.action}
          onPress={() =>
            Alert.alert('اشتراک‌گذاری', 'اشتراک‌گذاری در نسخه بعدی فعال می‌شود.')
          }
          activeOpacity={0.7}
        >
          <Text style={styles.actionText}>↗ شریک‌سازی</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHome = () => (
    <>
      <View style={styles.storiesWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {initialStories.map((story, index) => (
            <TouchableOpacity
              key={`${story.name}-${index}`}
              style={styles.story}
              onPress={() =>
                Alert.alert(story.name, 'نمایش داستان‌ها در نسخه بعدی فعال می‌شود.')
              }
            >
              <View style={styles.storyRing}>
                <Text style={styles.storyEmoji}>{story.emoji}</Text>
              </View>
              <Text style={styles.storyName}>{story.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>پست‌های تازه</Text>
        <Text style={styles.muted}>برای شما</Text>
      </View>
      {posts.map(renderPost)}
    </>
  );

  const renderSearch = () => (
    <View style={styles.panel}>
      <Text style={styles.pageTitle}>جستجو</Text>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="نام کاربر یا متن پست را جستجو کنید..."
        placeholderTextColor="#999"
        style={styles.input}
        textAlign="right"
      />
      <Text style={styles.muted}>نتایج جستجو</Text>
      {filteredPosts.length ? filteredPosts.map(renderPost) : (
        <Text style={styles.empty}>نتیجه‌ای پیدا نشد.</Text>
      )}
    </View>
  );

  const renderComposer = () => (
    <View style={styles.panel}>
      <Text style={styles.pageTitle}>ایجاد پست جدید</Text>
      <Text style={styles.muted}>فکر یا لحظه قشنگ خود را با دیگران شریک کنید.</Text>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        placeholder="چه چیزی در ذهن دارید؟"
        placeholderTextColor="#999"
        style={styles.composer}
        multiline
        textAlign="right"
        textAlignVertical="top"
      />
      <View style={styles.mediaTools}>
        <TouchableOpacity style={styles.mediaButton} onPress={chooseCamera}><Text style={styles.mediaButtonText}>📷 کمره</Text></TouchableOpacity>
        <TouchableOpacity style={styles.mediaButton} onPress={chooseGallery}><Text style={styles.mediaButtonText}>🖼️ گالری</Text></TouchableOpacity>
        <TouchableOpacity style={styles.mediaButton} onPress={chooseFile}><Text style={styles.mediaButtonText}>📎 فایل‌ها</Text></TouchableOpacity>
      </View>
      {selectedMedia && (
        <View style={styles.selectedMedia}>
          {selectedMedia.type === 'image' ? <Image source={{ uri: selectedMedia.uri }} style={styles.mediaPreview} resizeMode="cover" /> : <Text style={styles.fileAttachment}>📎 {selectedMedia.name}</Text>}
          <TouchableOpacity onPress={() => setSelectedMedia(null)}><Text style={styles.removeMedia}>حذف پیوست ✕</Text></TouchableOpacity>
        </View>
      )}
      <TouchableOpacity style={styles.primaryButton} onPress={addPost}>
        <Text style={styles.primaryButtonText}>نشر پست</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMessages = () => (
    <View style={styles.panel}>
      <Text style={styles.pageTitle}>پیام‌ها</Text>
      <View style={styles.emptyCard}>
        <Text style={styles.emptyEmoji}>💬</Text>
        <Text style={styles.emptyTitle}>پیام‌های خصوصی</Text>
        <Text style={styles.muted}>
          بخش گفت‌وگوی خصوصی در مرحله بعدی توسعه به سرور وصل می‌شود.
        </Text>
      </View>
    </View>
  );

  const renderProfile = () => (
    <View style={styles.panel}>
      <Text style={styles.pageTitle}>پروفایل</Text>
      <View style={styles.profileAvatar}>
        <Text style={styles.profileEmoji}>💗</Text>
      </View>
      <Text style={styles.profileName}>کاربر عشق من</Text>
      <Text style={styles.muted}>@myprofile</Text>
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{posts.length}</Text>
          <Text style={styles.muted}>پست‌ها</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>۰</Text>
          <Text style={styles.muted}>دنبال‌کننده</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>۰</Text>
          <Text style={styles.muted}>دنبال‌شونده</Text>
        </View>
      </View>
      <Text style={styles.profileNote}>
        این نسخه نمایشی است؛ حساب کاربری و دنبال‌کننده‌های واقعی پس از اتصال سرور فعال می‌شوند.
      </Text>
    </View>
  );

  const renderContent = () => {
    switch (tab) {
      case 'جستجو':
        return renderSearch();
      case 'ایجاد پست':
        return renderComposer();
      case 'پیام‌ها':
        return renderMessages();
      case 'پروفایل':
        return renderProfile();
      default:
        return renderHome();
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF7FB" />
      <View style={styles.header}>
        <Text style={styles.logo}>عشق من</Text>
        <Text style={styles.headerTagline}>دنیایی برای دوستی و خاطره‌ها 💗</Text>
      </View>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderContent()}
      </ScrollView>
      <View style={styles.bottomNav}>
        {tabs.map((item, index) => {
          const icons = ['⌂', '⌕', '＋', '✉', '◉'];
          const active = tab === item;
          return (
            <TouchableOpacity
              key={item}
              style={styles.navItem}
              onPress={() => setTab(item)}
              activeOpacity={0.7}
            >
              <Text style={[styles.navIcon, active && styles.navActive]}>{icons[index]}</Text>
              <Text style={[styles.navLabel, active && styles.navActive]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFF7FB',
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 13,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F4E4ED',
  },
  logo: {
    color: '#D63384',
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'right',
  },
  headerTagline: {
    color: '#8B7180',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 3,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 18,
  },
  storiesWrap: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  story: {
    alignItems: 'center',
    width: 76,
    marginHorizontal: 3,
  },
  storyRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#E65A9A',
    backgroundColor: '#FFF0F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyEmoji: {
    fontSize: 25,
  },
  storyName: {
    color: '#55434D',
    fontSize: 11,
    marginTop: 5,
  },
  sectionHeading: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#35232D',
    fontSize: 16,
    fontWeight: '700',
  },
  post: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F4E7EE',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF0F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 22,
  },
  userInfo: {
    flex: 1,
    marginHorizontal: 10,
  },
  userName: {
    color: '#33232C',
    fontWeight: '700',
    fontSize: 14,
    textAlign: 'right',
  },
  muted: {
    color: '#9A8790',
    fontSize: 11,
    textAlign: 'right',
  },
  more: {
    color: '#927D88',
    fontSize: 18,
    paddingHorizontal: 5,
  },
  postText: {
    color: '#44333C',
    fontSize: 14,
    lineHeight: 25,
    textAlign: 'right',
    marginTop: 13,
    marginBottom: 13,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#F5EAF0',
    paddingTop: 11,
  },
  action: {
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  actionText: {
    color: '#796570',
    fontSize: 12,
  },
  liked: {
    color: '#D6336C',
    fontWeight: '700',
  },
  panel: {
    padding: 16,
  },
  pageTitle: {
    color: '#35232D',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'right',
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEDCE6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#33232C',
    marginBottom: 18,
  },
  composer: {
    minHeight: 170,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEDCE6',
    borderRadius: 14,
    padding: 14,
    color: '#33232C',
    marginTop: 15,
    marginBottom: 14,
  },
  mediaTools: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 7,
    marginBottom: 12,
  },
  mediaButton: {
    flex: 1,
    backgroundColor: '#FFF0F7',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  mediaButtonText: {
    color: '#B82F72',
    fontSize: 12,
    fontWeight: '700',
  },
  selectedMedia: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F4E7EE',
  },
  mediaPreview: {
    width: '100%',
    height: 190,
    borderRadius: 9,
  },
  postImage: {
    width: '100%',
    height: 220,
    borderRadius: 11,
    marginBottom: 12,
    backgroundColor: '#FFF0F7',
  },
  fileAttachment: {
    color: '#9C356B',
    backgroundColor: '#FFF0F7',
    padding: 12,
    borderRadius: 9,
    textAlign: 'right',
    marginBottom: 10,
  },
  removeMedia: {
    color: '#B83262',
    fontSize: 12,
    textAlign: 'right',
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#D63384',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  empty: {
    color: '#927D88',
    textAlign: 'center',
    marginTop: 25,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyEmoji: {
    fontSize: 35,
    marginBottom: 10,
  },
  emptyTitle: {
    color: '#35232D',
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 8,
  },
  profileAvatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#FFE6F1',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 10,
  },
  profileEmoji: {
    fontSize: 40,
  },
  profileName: {
    color: '#35232D',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 10,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 20,
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#D63384',
    fontSize: 18,
    fontWeight: '800',
  },
  profileNote: {
    color: '#8B7180',
    fontSize: 12,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 18,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0E2E9',
    paddingTop: 8,
    paddingBottom: 7,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
  },
  navIcon: {
    color: '#9A8790',
    fontSize: 21,
    fontWeight: '700',
  },
  navLabel: {
    color: '#9A8790',
    fontSize: 10,
    marginTop: 2,
  },
  navActive: {
    color: '#D63384',
    fontWeight: '800',
  },
});
