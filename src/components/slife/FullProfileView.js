import React from 'react';
import { View, Image, StyleSheet, ScrollView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Typography } from '../../atomComponents';
import { COLORS, GRADIENTS, RADIUS } from '../../globalStyle/Theme';
import { AVAILABILITY_LABELS } from '../../constants/profileLabels';
import { getProfileCompletion } from '../../helpers/profileCompletion';
import { onboardBoardroom } from '../../assets/images';
import Avatar from './Avatar';
import Badge from './Badge';
import Chip from './Chip';
import IconButton from './IconButton';
import SectionHeader from './SectionHeader';
import Surface from './Surface';
import VerifiedBadge from './VerifiedBadge';
import Icon from './Icon';

const Section = ({ title, children, show = true }) => {
  if (!show) return null;
  return (
    <View style={styles.section}>
      <SectionHeader size="sm" title={title} mB={12} />
      {children}
    </View>
  );
};

const ListBlock = ({ items }) => (
  <View>
    {items.map(item => (
      <View key={item} style={styles.listRow}>
        <View style={styles.bullet}>
          <Icon.Check size={12} color={COLORS.primary} strokeWidth={2.5} />
        </View>
        <Typography role="bodyS" color={COLORS.body} style={styles.listText}>
          {item}
        </Typography>
      </View>
    ))}
  </View>
);

const IconBox = ({ children }) => (
  <View style={styles.iconBox}>{children}</View>
);

const FullProfileView = ({
  person,
  actions,
  headerActions,
  showCompletion = false,
  scroll = true,
  contentBottomInset,
}) => {
  const completion = getProfileCompletion(person);
  const cover = person.cover ?? onboardBoardroom;

  const content = (
    <>
      <View>
        <View style={styles.coverWrap}>
          <Image source={cover} style={styles.cover} />
          <LinearGradient
            colors={GRADIENTS.heroCover}
            style={StyleSheet.absoluteFill}
          />
          {headerActions}
        </View>
        <View style={styles.hero}>
          <View style={styles.avatarWrap}>
            <Avatar src={person.avatar} size={96} tier={person.tier} />
          </View>
          <Typography
            role="displayL"
            color={COLORS.foreground}
            numberOfLines={2}
            mT={12}
          >
            {person.name}
          </Typography>
          {!!person.headline && (
            <Typography
              role="body"
              color={COLORS.body}
              mT={4}
              numberOfLines={2}
            >
              {person.headline}
            </Typography>
          )}
          <View style={styles.badgeRow}>
            <VerifiedBadge tier={person.tier} />
            {!!person.availability && (
              <Badge
                tone="primary"
                variant="soft"
                size="sm"
                dot
                label={AVAILABILITY_LABELS[person.availability]}
              />
            )}
          </View>
        </View>
      </View>

      <View style={styles.intro}>
        {showCompletion && completion < 100 && (
          <Surface
            variant="tinted"
            padding={14}
            radius={RADIUS.lg}
            shadow={false}
            style={styles.completion}
          >
            <View style={styles.completionRow}>
              <Typography role="label" color={COLORS.primary}>
                Profile completion
              </Typography>
              <Typography role="numeralS" color={COLORS.foreground}>
                {completion}%
              </Typography>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${completion}%` }]} />
            </View>
          </Surface>
        )}

        {!!person.shortIntro && (
          <Typography role="bodyS" color={COLORS.body} mT={4}>
            {person.shortIntro}
          </Typography>
        )}

        <Surface variant="flat" padding={14} style={styles.metaCard}>
          {(!!person.currentPosition || !!person.company) && (
            <View style={styles.metaItem}>
              <Icon.Building size={16} color={COLORS.primary} />
              <Typography
                role="bodyS"
                color={COLORS.foreground}
                style={styles.metaText}
              >
                {[person.currentPosition, person.company]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </View>
          )}
          {!!person.location && (
            <View style={styles.metaItem}>
              <Icon.Pin size={16} color={COLORS.primary} />
              <Typography
                role="bodyS"
                color={COLORS.body}
                style={styles.metaText}
              >
                {person.location}
              </Typography>
            </View>
          )}
          {(person.industry ||
            person.yearsExperience != null ||
            person.timezone) && (
            <View style={styles.metaItem}>
              <Icon.Doc size={16} color={COLORS.primary} />
              <Typography
                role="caption"
                color={COLORS.mute}
                style={styles.metaText}
              >
                {[
                  person.industry,
                  person.yearsExperience != null
                    ? `${person.yearsExperience}+ years experience`
                    : null,
                  person.timezone?.replace(/_/g, ' '),
                ]
                  .filter(Boolean)
                  .join('  ·  ')}
              </Typography>
            </View>
          )}
        </Surface>

        {!!person.lookingFor?.length && (
          <View style={styles.chipWrap}>
            {(person.lookingFor || []).map(item => (
              <Chip key={item} label={`Looking for: ${item}`} active />
            ))}
          </View>
        )}

        {!!actions && <View style={styles.actions}>{actions}</View>}
      </View>

      <View style={styles.body}>
        <Section title="About" show={!!person.bio}>
          <Typography role="body" color={COLORS.body}>
            {person.bio}
          </Typography>
          {!!person.videoIntro && (
            <Surface variant="raised" padding={14} style={styles.videoCard}>
              <IconBox>
                <Icon.Mic size={20} color={COLORS.primary} />
              </IconBox>
              <View>
                <Typography role="titleS" color={COLORS.foreground}>
                  Video introduction
                </Typography>
                <Typography role="caption" color={COLORS.mute}>
                  {person.videoIntro}
                </Typography>
              </View>
            </Surface>
          )}
        </Section>

        <Section
          title="Professional experience"
          show={(person.experience?.length ?? 0) > 0}
        >
          {(person.experience || []).map(e => (
            <Surface
              key={`${e.role}-${e.company}`}
              variant="raised"
              style={styles.card}
            >
              <View style={styles.cardRow}>
                <IconBox>
                  <Icon.Building size={20} color={COLORS.primary} />
                </IconBox>
                <View style={styles.cardCopy}>
                  <Typography role="titleS" color={COLORS.foreground}>
                    {e.role}
                  </Typography>
                  <Typography role="caption" color={COLORS.body}>
                    {e.company}
                  </Typography>
                  {!!e.description && (
                    <Typography role="caption" color={COLORS.mute} mT={4}>
                      {e.description}
                    </Typography>
                  )}
                </View>
                <Typography
                  role="micro"
                  color={COLORS.mute}
                  style={styles.period}
                >
                  {e.period}
                </Typography>
              </View>
            </Surface>
          ))}
        </Section>

        <Section title="Education" show={(person.education?.length ?? 0) > 0}>
          {(person.education || []).map(e => (
            <Surface
              key={`${e.school}-${e.degree}`}
              variant="raised"
              style={styles.card}
            >
              <View style={styles.cardRow}>
                <IconBox>
                  <Icon.Doc size={20} color={COLORS.primary} />
                </IconBox>
                <View style={styles.cardCopy}>
                  <Typography role="titleS" color={COLORS.foreground}>
                    {e.school}
                  </Typography>
                  <Typography role="caption" color={COLORS.body}>
                    {e.degree}
                    {e.field ? ` · ${e.field}` : ''}
                  </Typography>
                </View>
                <Typography
                  role="micro"
                  color={COLORS.mute}
                  style={styles.period}
                >
                  {e.period}
                </Typography>
              </View>
            </Surface>
          ))}
        </Section>

        <Section
          title="Certifications"
          show={(person.certifications?.length ?? 0) > 0}
        >
          {(person.certifications || []).map(c => (
            <View key={c.name} style={styles.listRow}>
              <Icon.Doc size={16} color={COLORS.primary} />
              <View style={styles.listText}>
                <Typography role="bodyS" color={COLORS.body}>
                  {c.name}
                </Typography>
                {(c.issuer || c.year) && (
                  <Typography role="micro" color={COLORS.mute}>
                    {[c.issuer, c.year].filter(Boolean).join(' · ')}
                  </Typography>
                )}
              </View>
            </View>
          ))}
        </Section>

        <Section title="Licenses" show={(person.licenses?.length ?? 0) > 0}>
          {person.licenses?.map(l => (
            <View key={l.name} style={styles.listRow}>
              <Icon.Doc size={16} color={COLORS.primary} />
              <View style={styles.listText}>
                <Typography role="bodyS" color={COLORS.body}>
                  {l.name}
                </Typography>
                <Typography role="micro" color={COLORS.mute}>
                  {[l.issuer, l.number].filter(Boolean).join(' · ')}
                </Typography>
              </View>
            </View>
          ))}
        </Section>

        <Section
          title="Career highlights & achievements"
          show={(person.highlights?.length ?? 0) > 0}
        >
          <ListBlock items={person.highlights ?? []} />
        </Section>

        <Section
          title="Awards & recognition"
          show={(person.awards?.length ?? 0) > 0}
        >
          <ListBlock items={person.awards ?? []} />
        </Section>

        <Section
          title="Skills & expertise"
          show={(person.skills?.length ?? 0) > 0}
        >
          <View style={styles.chipWrap}>
            {(person.skills || []).map(s => (
              <Chip key={s} label={s} />
            ))}
          </View>
        </Section>

        <Section
          title="Areas of specialization"
          show={(person.specializations?.length ?? 0) > 0}
        >
          <View style={styles.chipWrap}>
            {(person.specializations || []).map(s => (
              <Chip key={s} label={s} active />
            ))}
          </View>
        </Section>

        <Section
          title="Professional interests"
          show={(person.interests?.length ?? 0) > 0}
        >
          <View style={styles.chipWrap}>
            {(person.interests || []).map(i => (
              <Chip key={i} label={i} active />
            ))}
          </View>
        </Section>

        <Section
          title="Networking goals"
          show={(person.networkingGoals?.length ?? 0) > 0}
        >
          <View style={styles.chipWrap}>
            {(person.networkingGoals || []).map(g => (
              <Chip key={g} label={g} />
            ))}
          </View>
        </Section>

        <Section title="Languages" show={(person.languages?.length ?? 0) > 0}>
          <View style={styles.chipWrap}>
            {(person.languages || []).map(l => (
              <Chip key={l} label={l} />
            ))}
          </View>
        </Section>

        <Section
          title="Featured projects"
          show={(person.projects?.filter(p => p.featured).length ?? 0) > 0}
        >
          {person.projects
            ?.filter(p => p.featured)
            .map(p => (
              <Surface key={p.title} variant="raised" style={styles.card}>
                <Typography role="titleS" color={COLORS.foreground}>
                  {p.title}
                </Typography>
                {!!p.description && (
                  <Typography role="caption" color={COLORS.body} mT={4}>
                    {p.description}
                  </Typography>
                )}
                {!!p.url && (
                  <Typography role="micro" color={COLORS.primary} mT={8}>
                    {p.url}
                  </Typography>
                )}
              </Surface>
            ))}
        </Section>

        <Section
          title="Portfolio links"
          show={(person.portfolioLinks?.length ?? 0) > 0}
        >
          {person.portfolioLinks?.map(l => (
            <View key={l.url} style={styles.listRow}>
              <Icon.Globe size={16} color={COLORS.primary} />
              <View style={styles.listText}>
                <Typography role="titleS" color={COLORS.foreground}>
                  {l.label}
                </Typography>
                <Typography role="micro" color={COLORS.mute}>
                  {l.url}
                </Typography>
              </View>
            </View>
          ))}
        </Section>

        <Section title="Documents" show={(person.documents?.length ?? 0) > 0}>
          {person.documents?.map(d => (
            <Surface
              key={d.name}
              variant="raised"
              padding={14}
              style={[styles.card, styles.docCard]}
            >
              <IconBox>
                <Icon.Doc size={20} color={COLORS.primary} />
              </IconBox>
              <View style={styles.cardCopy}>
                <Typography
                  role="titleS"
                  color={COLORS.foreground}
                  numberOfLines={1}
                >
                  {d.name}
                </Typography>
                <Typography
                  role="micro"
                  color={COLORS.mute}
                  textTransform="capitalize"
                >
                  {d.category}
                </Typography>
              </View>
            </Surface>
          ))}
        </Section>

        <Section
          title="Contact & online presence"
          show={
            !!(
              person.website ||
              person.linkedin ||
              person.facebook ||
              person.instagram ||
              person.youtube ||
              person.preferredContact
            )
          }
        >
          <View style={styles.socialRow}>
            {!!person.linkedin && (
              <IconButton variant="outline" size={44}>
                <Icon.LinkedIn />
              </IconButton>
            )}
            {!!person.website && (
              <IconButton variant="outline" size={44} icon={Icon.Globe} />
            )}
            {!!person.instagram && (
              <IconButton variant="outline" size={44} icon={Icon.Instagram} />
            )}
            {!!person.facebook && (
              <IconButton variant="outline" size={44}>
                <Icon.Facebook />
              </IconButton>
            )}
          </View>
          {!!person.preferredContact && (
            <Typography role="caption" color={COLORS.mute} mT={12}>
              Preferred contact: {person.preferredContact}
            </Typography>
          )}
        </Section>

        <Section title="Business information" show={!!person.business}>
          <Surface variant="raised" style={styles.card}>
            <Typography role="titleS" color={COLORS.foreground}>
              {person.business?.name}
            </Typography>
            {!!person.business?.category && (
              <Typography role="caption" color={COLORS.body}>
                {person.business.category}
              </Typography>
            )}
            {!!person.business?.address && (
              <Typography role="caption" color={COLORS.mute}>
                {person.business.address}
              </Typography>
            )}
            {!!person.business?.phone && (
              <Typography role="caption" color={COLORS.mute}>
                {person.business.phone}
              </Typography>
            )}
            {!!person.business?.email && (
              <Typography role="caption" color={COLORS.mute}>
                {person.business.email}
              </Typography>
            )}
          </Surface>
        </Section>

        <Section
          title="Professional memberships"
          show={(person.memberships?.length ?? 0) > 0}
        >
          <ListBlock items={person.memberships ?? []} />
        </Section>

        <Section
          title="Volunteer experience"
          show={(person.volunteer?.length ?? 0) > 0}
        >
          {person.volunteer?.map(v => (
            <Surface
              key={`${v.role}-${v.company}`}
              variant="raised"
              style={styles.card}
            >
              <View style={styles.cardRow}>
                <View style={styles.cardCopy}>
                  <Typography role="titleS" color={COLORS.foreground}>
                    {v.role}
                  </Typography>
                  <Typography role="caption" color={COLORS.body}>
                    {v.company}
                  </Typography>
                </View>
                <Typography
                  role="micro"
                  color={COLORS.mute}
                  style={styles.period}
                >
                  {v.period}
                </Typography>
              </View>
            </Surface>
          ))}
        </Section>

        <Section
          title="Interests & communities"
          show={(person.communities?.length ?? 0) > 0}
        >
          <View style={styles.chipWrap}>
            {person.communities?.map(c => (
              <Chip key={c} label={c} active />
            ))}
          </View>
        </Section>

        <Section
          title="Featured articles & posts"
          show={(person.featuredArticles?.length ?? 0) > 0}
        >
          {person.featuredArticles?.map(a => (
            <View key={a.title} style={styles.listRow}>
              <Icon.Doc size={16} color={COLORS.primary} />
              <Typography
                role="bodyS"
                color={COLORS.body}
                style={styles.listText}
              >
                {a.title}
              </Typography>
            </View>
          ))}
        </Section>
      </View>
    </>
  );

  if (!scroll) return content;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.scroll,
        contentBottomInset != null && { paddingBottom: contentBottomInset },
      ]}
    >
      {content}
    </ScrollView>
  );
};

export default FullProfileView;

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 32,
  },
  coverWrap: {
    height: 200,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.surface,
  },
  cover: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  hero: {
    paddingHorizontal: 20,
    marginTop: -48,
    zIndex: 2,
  },
  avatarWrap: {
    alignSelf: 'flex-start',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  intro: {
    paddingHorizontal: 20,
    marginTop: 18,
  },
  completion: {
    marginBottom: 16,
  },
  completionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  barTrack: {
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.hairlineStrong,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
  },
  metaCard: {
    marginTop: 16,
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    flex: 1,
    minWidth: 0,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  actions: {
    marginTop: 20,
  },
  body: {
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 32,
  },
  videoCard: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  card: {
    marginBottom: 10,
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
  },
  period: {
    marginLeft: 8,
    paddingTop: 2,
    textTransform: 'uppercase',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  listText: {
    flex: 1,
    minWidth: 0,
  },
  bullet: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
