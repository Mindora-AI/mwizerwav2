/**
 * Community feed + shortcut into the verified therapist directory.
 * Posts are public, non-clinical, and local-first.
 */

import { useState, type JSX } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { formatLocalizedDate } from '../../src/localization/index.ts';
import {
  EditorialEmptyState,
  Emergency114ConfirmationModal,
  NonClinicalBanner,
  OutlinedEditorialCard,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { 
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';

export default function CommunityScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();
  const [draft, setDraft] = useState<string>('');
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  const handleShare = (): void => {
    const body = draft.trim();
    if (!body) {
      return;
    }
    store.addLocalCommunityPost(body);
    setDraft('');
  };

  return (
    <ScreenContainer
      overline={dict.common.nonClinicalBadge}
      title={dict.community.screenTitle}
      subtitle={dict.community.subtitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <NonClinicalBanner message={dict.community.localOnlyNotice} />

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: '/(main)/resources',
            params: { section: 'therapists' },
          })
        }
        style={styles.therapistShortcut}
      >
        <View style={styles.therapistIcon}>
          <AppIcon name="user-round" size={18} color={BRAND_PALETTE.warmBeige} />
        </View>
        <View style={styles.flexCopy}>
          <Text style={styles.therapistTitle}>{dict.community.therapistsShortcut}</Text>
          <Text style={styles.therapistCaption}>{dict.resources.therapistDirectoryTitle}</Text>
        </View>
        <AppIcon name="chevron-right" size={16} color={BRAND_PALETTE.deepNavy} />
      </Pressable>

      <WarmSurfaceCard>
        <TextInput
          accessibilityLabel={dict.community.sharePlaceholder}
          placeholder={dict.community.sharePlaceholder}
          placeholderTextColor={BRAND_PALETTE.inkMuted}
          value={draft}
          onChangeText={setDraft}
          multiline
          style={styles.shareInput}
        />
        <PrimaryButton
          label={dict.community.shareAction}
          icon="plus"
          compact
          variant="navy"
          onPress={handleShare}
        />
      </WarmSurfaceCard>

      {state.communityPosts.length === 0 ? (
        <EditorialEmptyState
          icon="users"
          title={dict.community.emptyTitle}
          description={dict.community.subtitle}
        />
      ) : (
        state.communityPosts.map((post) => (
          <OutlinedEditorialCard key={post.id}>
            <View style={styles.postHeader}>
              <Text style={styles.postAuthor}>{post.author[state.language]}</Text>
              {post.isLocalOnly ? (
                <View style={styles.localBadge}>
                  <Text style={styles.localBadgeText}>{dict.community.localBadge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.postBody}>{post.body[state.language]}</Text>
            <Text style={styles.postDate}>
              {formatLocalizedDate(post.createdAt, state.language)}
            </Text>
          </OutlinedEditorialCard>
        ))
      )}

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void store.emergencyService.confirmAndOpenDialer(true, state.language);
          setEmergencyModalVisible(false);
        }}
        onCancel={() => setEmergencyModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  therapistShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  therapistIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flexCopy: {
    flex: 1,
    gap: 2,
  },
  therapistTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  therapistCaption: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  shareInput: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  postAuthor: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
    flex: 1,
  },
  localBadge: {
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.pill,
  },
  localBadgeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 9,
    color: BRAND_PALETTE.deepNavy,
  },
  postBody: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  postDate: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
});
