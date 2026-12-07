'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Modal } from '@/components/ui/Modal';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { AppLayout } from '@/components/layout/AppLayout';
import { useToast } from '@/components/ui/Toast';
import { ConfirmDelete } from '@/components/ui/ConfirmDelete';
import { fellowsAPI, placementAPI, cohortsAPI } from '@/lib/api';
import type { Fellow, Profile, JobOpportunity, PlacementMatch, Cohort } from '@/types';
import { trackLabel, words } from '@/lib/labels';
import {
  AnimatedIcon,
  Avatar,
  Badge,
  Button,
  Checkbox,
  DataTable,
  EmptyState,
  IconButton,
  Metric,
  PageHeader,
  ProgressBar,
  SearchField,
  Section,
  Select,
  SprintSteps,
  StatusBadge,
  Tabs,
  TextField,
} from '@/components/mentorled';

const MATCH_STATUS_ORDER = ['suggested', 'approved', 'introduced', 'interviewing', 'offered', 'hired'];

type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const MATCH_STATUS_TONE: Record<string, Tone> = {
  suggested: 'neutral',
  approved: 'info',
  introduced: 'warning',
  interviewing: 'warning',
  offered: 'success',
  hired: 'success',
  rejected: 'danger',
  withdrawn: 'neutral',
};

const OPP_STATUS_TONE: Record<string, Tone> = { active: 'success', filled: 'info', closed: 'neutral' };

const OPP_STATUS_FILTER = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'filled', label: 'Filled' },
  { value: 'closed', label: 'Closed' },
];

const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid Level' },
];

function Textarea({ id, label, ...rest }: { id: string; label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="ml-field">
      <label className="ml-field__label" htmlFor={id}>{label}</label>
      <textarea id={id} className="ml-input" {...rest} />
    </div>
  );
}

export default function PlacementPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'profiles' | 'opportunities' | 'matches'>('profiles');
  const [fellows, setFellows] = useState<Fellow[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [opportunities, setOpportunities] = useState<JobOpportunity[]>([]);
  const [matches, setMatches] = useState<PlacementMatch[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [matching, setMatching] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [oppStatusFilter, setOppStatusFilter] = useState('active');
  const [oppSearchQuery, setOppSearchQuery] = useState('');
  const [selectedFellowForMatches, setSelectedFellowForMatches] = useState('');

  // Modals
  const [profileModal, setProfileModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [oppModal, setOppModal] = useState(false);
  const [editingOpp, setEditingOpp] = useState<JobOpportunity | null>(null);
  const [introModal, setIntroModal] = useState(false);
  const [introDraft, setIntroDraft] = useState<any>(null);
  const [draftingIntro, setDraftingIntro] = useState<string | null>(null);
  const [savingOpp, setSavingOpp] = useState(false);
  const [updatingMatchStatus, setUpdatingMatchStatus] = useState<string | null>(null);
  const [deletingOpp, setDeletingOpp] = useState<JobOpportunity | null>(null);
  const [oppSaved, setOppSaved] = useState(0);

  // Opportunity form
  const [oppForm, setOppForm] = useState({
    title: '',
    employer_name: '',
    employer_contact_email: '',
    description: '',
    requirements: '',
    preferred_skills: '',
    experience_level: 'entry',
    location: '',
    remote_ok: true,
  });

  const fetchData = useCallback(async () => {
    try {
      const [fellowsRes, profilesRes, oppsRes, cohortsRes] = await Promise.all([
        fellowsAPI.list(selectedCohortId || undefined),
        placementAPI.listProfiles(selectedCohortId || undefined),
        placementAPI.listOpportunities(),
        cohortsAPI.list().catch(() => ({ data: [] })),
      ]);

      setFellows(fellowsRes.data);
      setProfiles(profilesRes.data);
      setOpportunities(oppsRes.data);
      setCohorts(cohortsRes.data);
    } catch (error) {
      console.error('Error fetching placement data:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCohortId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Fetch matches when fellow is selected
  useEffect(() => {
    if (selectedFellowForMatches) {
      placementAPI.getFellowMatches(selectedFellowForMatches)
        .then(res => setMatches(res.data))
        .catch(() => setMatches([]));
    }
  }, [selectedFellowForMatches]);

  const handleGenerateProfile = async (fellowId: string) => {
    setGenerating(fellowId);
    try {
      const response = await placementAPI.generateProfile(fellowId);
      setSelectedProfile(response.data.profile);
      setProfileModal(true);
      await fetchData();
    } catch (error) {
      console.error('Error generating profile:', error);
      toast('Failed to generate profile. Please try again.', 'error');
    } finally {
      setGenerating(null);
    }
  };

  const handleMatchOpportunities = async (fellowId: string) => {
    setMatching(fellowId);
    try {
      const response = await placementAPI.matchOpportunities(fellowId);
      setMatches(response.data.matches);
      setSelectedFellowForMatches(fellowId);
      setActiveTab('matches');
    } catch (error) {
      console.error('Error matching opportunities:', error);
      toast('Failed to match opportunities. Ensure there are active opportunities.', 'error');
    } finally {
      setMatching(null);
    }
  };

  const handleViewProfile = (fellowId: string) => {
    const profile = profiles.find(p => p.fellow_id === fellowId);
    if (profile) {
      setSelectedProfile(profile);
      setProfileModal(true);
    }
  };

  const handleSaveOpportunity = async () => {
    setSavingOpp(true);
    try {
      const data = {
        ...oppForm,
        requirements: oppForm.requirements ? oppForm.requirements.split(',').map(s => s.trim()).filter(Boolean) : [],
        preferred_skills: oppForm.preferred_skills ? oppForm.preferred_skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      };

      if (editingOpp) {
        await placementAPI.updateOpportunity(editingOpp.id, data);
      } else {
        await placementAPI.createOpportunity(data);
      }

      setOppModal(false);
      resetOppForm();
      setOppSaved(n => n + 1);
      await fetchData();
    } catch (error) {
      console.error('Error saving opportunity:', error);
      toast('Failed to save opportunity.', 'error');
    } finally {
      setSavingOpp(false);
    }
  };

  const handleEditOpp = (opp: JobOpportunity) => {
    setEditingOpp(opp);
    setOppForm({
      title: opp.title,
      employer_name: opp.employer_name,
      employer_contact_email: opp.employer_contact_email || '',
      description: opp.description || '',
      requirements: (opp.requirements || []).join(', '),
      preferred_skills: (opp.preferred_skills || []).join(', '),
      experience_level: opp.experience_level || 'entry',
      location: opp.location || '',
      remote_ok: opp.remote_ok ?? true,
    });
    setOppModal(true);
  };

  const handleOppStatus = async (id: string, status: string) => {
    try {
      await placementAPI.updateOpportunityStatus(id, status);
      await fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDraftIntro = async (matchId: string) => {
    setDraftingIntro(matchId);
    try {
      const response = await placementAPI.draftIntroduction(matchId);
      setIntroDraft(response.data.draft);
      setIntroModal(true);
    } catch (error) {
      console.error('Error drafting introduction:', error);
      toast('Failed to draft introduction.', 'error');
    } finally {
      setDraftingIntro(null);
    }
  };

  const handleMatchStatusUpdate = async (matchId: string, newStatus: string) => {
    setUpdatingMatchStatus(matchId);
    try {
      await placementAPI.updateMatchStatus(matchId, newStatus);
      // Refresh matches
      if (selectedFellowForMatches) {
        const res = await placementAPI.getFellowMatches(selectedFellowForMatches);
        setMatches(res.data);
      }
    } catch (error) {
      console.error('Error updating match status:', error);
    } finally {
      setUpdatingMatchStatus(null);
    }
  };

  const resetOppForm = () => {
    setEditingOpp(null);
    setOppForm({
      title: '',
      employer_name: '',
      employer_contact_email: '',
      description: '',
      requirements: '',
      preferred_skills: '',
      experience_level: 'entry',
      location: '',
      remote_ok: true,
    });
  };

  const getNextStatus = (current: string) => {
    const idx = MATCH_STATUS_ORDER.indexOf(current);
    if (idx >= 0 && idx < MATCH_STATUS_ORDER.length - 1) {
      return MATCH_STATUS_ORDER[idx + 1];
    }
    return null;
  };

  // Filtered data
  const filteredFellows = useMemo(() => {
    if (!searchQuery) return fellows;
    const q = searchQuery.toLowerCase();
    return fellows.filter(f =>
      f.name.toLowerCase().includes(q) || f.role.toLowerCase().includes(q)
    );
  }, [fellows, searchQuery]);

  const fellowsWithProfiles = filteredFellows.filter(f =>
    profiles.some(p => p.fellow_id === f.id)
  );
  const fellowsWithoutProfiles = filteredFellows.filter(f =>
    !profiles.some(p => p.fellow_id === f.id)
  );

  const filteredOpportunities = useMemo(() => {
    let filtered = opportunities;
    if (oppStatusFilter && oppStatusFilter !== 'all') {
      filtered = filtered.filter(o => o.status === oppStatusFilter);
    }
    if (oppSearchQuery) {
      const q = oppSearchQuery.toLowerCase();
      filtered = filtered.filter(o =>
        o.title.toLowerCase().includes(q) || o.employer_name.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [opportunities, oppStatusFilter, oppSearchQuery]);

  const fellowsWithProfilesList = fellows.filter(f => profiles.some(p => p.fellow_id === f.id));

  const stats = useMemo(() => ({
    profiles: profiles.length,
    activeOpps: opportunities.filter(o => o.status === 'active').length,
    totalMatches: matches.length,
    introsSent: matches.filter(m => m.introduction_sent).length,
  }), [profiles, opportunities, matches]);

  if (loading) {
    return (
      <AppLayout>
        <PageSkeleton />
      </AppLayout>
    );
  }

  const oppColumns = [
    {
      key: 'title',
      label: 'Opportunity',
      sortable: true,
      render: (o: JobOpportunity) => (
        <span className="ml-cell">
          <b>{o.title}</b>
          <small>{o.employer_name}</small>
        </span>
      ),
      export: (o: JobOpportunity) => `${o.title} (${o.employer_name})`,
    },
    {
      key: 'location',
      label: 'Location',
      sortable: true,
      render: (o: JobOpportunity) => (
        <span className="text-sm">
          {o.location || (o.remote_ok ? 'Remote' : '–')}
          {o.location && o.remote_ok ? <span className="text-fg3"> · Remote OK</span> : null}
        </span>
      ),
      export: (o: JobOpportunity) => [o.location, o.remote_ok ? 'Remote OK' : ''].filter(Boolean).join(' · '),
    },
    {
      key: 'experience_level',
      label: 'Level',
      sortable: true,
      render: (o: JobOpportunity) => EXPERIENCE_LEVELS.find(l => l.value === o.experience_level)?.label || words(o.experience_level) || '–',
      export: (o: JobOpportunity) => EXPERIENCE_LEVELS.find(l => l.value === o.experience_level)?.label || words(o.experience_level),
    },
    {
      key: 'requirements',
      label: 'Skills',
      render: (o: JobOpportunity) =>
        o.requirements && o.requirements.length > 0 ? (
          <span className="ml-cell-row" style={{ flexWrap: 'wrap' }}>
            {o.requirements.slice(0, 2).map((skill, idx) => (
              <Badge key={idx}>{skill}</Badge>
            ))}
            {o.requirements.length > 2 && <Badge>+{o.requirements.length - 2}</Badge>}
          </span>
        ) : (
          '–'
        ),
      export: (o: JobOpportunity) => (o.requirements || []).join('; '),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (o: JobOpportunity) => (
        <Badge tone={OPP_STATUS_TONE[o.status] || 'neutral'} dot>
          {words(o.status)}
        </Badge>
      ),
      export: (o: JobOpportunity) => words(o.status),
    },
    {
      label: 'Actions',
      actions: true,
      align: 'right' as const,
      export: false as const,
      render: (o: JobOpportunity) => (
        <span className="ml-cell-row" style={{ justifyContent: 'flex-end' }}>
          <Button size="sm" variant="ghost" onClick={() => handleEditOpp(o)}>Edit</Button>
          {o.status === 'active' && (
            <Button size="sm" variant="ghost" onClick={() => handleOppStatus(o.id, 'closed')}>Close</Button>
          )}
          <IconButton icon="trash" size="sm" label={`Delete ${o.title}`} onClick={(e) => { e.stopPropagation(); setDeletingOpp(o); }} />
        </span>
      ),
    },
  ];

  const tabs = [
    { id: 'profiles', label: 'Profiles', count: fellows.length },
    { id: 'opportunities', label: 'Opportunities', count: opportunities.length },
    { id: 'matches', label: 'Matches', ...(selectedFellowForMatches ? { count: matches.length } : {}) },
  ];

  return (
    <AppLayout>
      <PageHeader
        title="Placement"
        description="Build fellow profiles, match them with opportunities and track each introduction to a hire."
        actions={
          <Select
            aria-label="Cohort"
            value={selectedCohortId}
            onChange={(e) => { setSelectedCohortId(e.target.value); setLoading(true); }}
          >
            <option value="">All cohorts</option>
            {cohorts.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        }
      />

      {/* Stats */}
      <div className="ml-grid" style={{ ['--min' as string]: '200px' }}>
        <Metric label="Profiles" value={stats.profiles} note={`${fellows.length - fellowsWithProfilesList.length} fellows still need one`} />
        <Metric label="Active opportunities" value={stats.activeOpps} note={`${opportunities.length} in total`} />
        {selectedFellowForMatches ? (
          <>
            <Metric label="Matches" value={stats.totalMatches} note="For the selected fellow" />
            <Metric label="Introductions sent" value={stats.introsSent} note="For the selected fellow" />
          </>
        ) : null}
      </div>

      <Tabs
        tabs={tabs}
        active={activeTab}
        onChange={(id) => setActiveTab(id as 'profiles' | 'opportunities' | 'matches')}
        label="Placement views"
      />

      {/* Profiles Tab */}
      {activeTab === 'profiles' && (
        <div className="ml-stack app-fade">
          <SearchField
            label="Search fellows"
            placeholder="Search fellows by name or track"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ maxWidth: 360 }}
          />

          {filteredFellows.length === 0 ? (
            <Section>
              <EmptyState icon="user" title="No fellows found">
                Fellows appear here once they join the programme.
              </EmptyState>
            </Section>
          ) : (
            <>
              {fellowsWithoutProfiles.length > 0 && (
                <Section
                  title="Needs a profile"
                  description={`${fellowsWithoutProfiles.length} fellow${fellowsWithoutProfiles.length !== 1 ? 's' : ''} without a placement profile`}
                  flush
                >
                  <div className="ml-todo">
                    {fellowsWithoutProfiles.map((fellow) => (
                      <div className="ml-todo__row" key={fellow.id}>
                        <Avatar name={fellow.name} size={32} />
                        <span className="ml-cell">
                          <b>{fellow.name}</b>
                          <small>{trackLabel(fellow.role)}</small>
                        </span>
                        <Button
                          size="sm"
                          variant="secondary"
                          iconLeft={generating === fellow.id ? undefined : 'zap'}
                          onClick={() => handleGenerateProfile(fellow.id)}
                          loading={generating === fellow.id}
                          disabled={generating === fellow.id}
                        >
                          Generate Profile
                        </Button>
                      </div>
                    ))}
                  </div>
                </Section>
              )}

              {fellowsWithProfiles.length > 0 && (
                <Section
                  title="Profiles ready"
                  description={`${fellowsWithProfiles.length} fellow${fellowsWithProfiles.length !== 1 ? 's' : ''} ready to match`}
                >
                  <div className="ml-grid" style={{ ['--min' as string]: '280px' }}>
                    {fellowsWithProfiles.map((fellow) => {
                      const profile = profiles.find(p => p.fellow_id === fellow.id);
                      return (
                        <article key={fellow.id} className="ml-card flex flex-col gap-4">
                          <div className="flex items-start gap-3">
                            <Avatar name={fellow.name} size={40} />
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-fg1">{fellow.name}</div>
                              <div className="text-sm text-fg2">{trackLabel(fellow.role)}</div>
                            </div>
                            <StatusBadge status="active" label="Profile ready" />
                          </div>
                          {profile?.headline && <p className="line-clamp-2 text-sm text-fg2">{profile.headline}</p>}
                          <footer className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                            <span className="flex items-center gap-1">
                              <IconButton icon="eye" size="sm" label={`View profile for ${fellow.name}`} onClick={() => handleViewProfile(fellow.id)} />
                              <button
                                type="button"
                                className="ml-iconbtn ml-iconbtn--sm"
                                aria-label={`Regenerate profile for ${fellow.name}`}
                                title="Regenerate profile"
                                onClick={() => handleGenerateProfile(fellow.id)}
                                disabled={generating === fellow.id}
                              >
                                <AnimatedIcon name="refresh" size={16} play={generating === fellow.id} />
                              </button>
                            </span>
                            <Button
                              size="sm"
                              variant="secondary"
                              iconLeft={matching === fellow.id ? undefined : 'target'}
                              onClick={() => handleMatchOpportunities(fellow.id)}
                              loading={matching === fellow.id}
                              disabled={matching === fellow.id}
                            >
                              Match Jobs
                            </Button>
                          </footer>
                        </article>
                      );
                    })}
                  </div>
                </Section>
              )}
            </>
          )}
        </div>
      )}

      {/* Opportunities Tab */}
      {activeTab === 'opportunities' && (
        <div className="app-fade">
          <DataTable
            title={
              <span className="ml-cell-row">
                Opportunities
                {oppSaved ? <AnimatedIcon key={oppSaved} name="check" size={18} label="Opportunity saved" /> : null}
              </span>
            }
            columns={oppColumns}
            rows={filteredOpportunities}
            search={false}
            exportName="opportunities"
            toolbar={
              <Button size="sm" variant="primary" iconLeft="plus" onClick={() => { resetOppForm(); setOppModal(true); }}>
                Add Opportunity
              </Button>
            }
            filters={
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchField
                  label="Search opportunities"
                  placeholder="Search by title or employer"
                  value={oppSearchQuery}
                  onChange={(e) => setOppSearchQuery(e.target.value)}
                />
                <Select
                  aria-label="Status"
                  value={oppStatusFilter}
                  onChange={(e) => setOppStatusFilter(e.target.value)}
                  options={OPP_STATUS_FILTER}
                />
              </div>
            }
            empty={
              <EmptyState
                icon="briefcase"
                title="No opportunities"
                action={
                  <Button size="sm" variant="secondary" iconLeft="plus" onClick={() => { resetOppForm(); setOppModal(true); }}>
                    Add Opportunity
                  </Button>
                }
              >
                Create a job opportunity to start matching fellows.
              </EmptyState>
            }
          />
        </div>
      )}

      {/* Matches Tab */}
      {activeTab === 'matches' && (
        <div className="ml-stack app-fade">
          <Select
            aria-label="Fellow"
            value={selectedFellowForMatches}
            onChange={(e) => setSelectedFellowForMatches(e.target.value)}
            style={{ maxWidth: 360 }}
          >
            <option value="">Select a fellow</option>
            {fellowsWithProfilesList.map(f => (
              <option key={f.id} value={f.id}>{f.name} · {trackLabel(f.role)}</option>
            ))}
          </Select>

          {!selectedFellowForMatches ? (
            <Section>
              <EmptyState icon="target" title="Select a fellow">
                Choose a fellow above to see their matches, or create matches from the Profiles tab.
              </EmptyState>
            </Section>
          ) : matches.length === 0 ? (
            <Section>
              <EmptyState icon="target" title="No matches yet">
                Use Match Jobs on the Profiles tab to find opportunities for this fellow.
              </EmptyState>
            </Section>
          ) : (
            <div className="ml-grid" style={{ ['--min' as string]: '340px' }}>
              {matches.map((match) => {
                const nextStatus = getNextStatus(match.status);
                const stepIdx = MATCH_STATUS_ORDER.indexOf(match.status);
                return (
                  <article key={match.match_id} className="ml-card ml-sprintcard">
                    <header className="ml-sprintcard__top">
                      <div>
                        {match.employer_name ? <div className="ml-kicker">{match.employer_name}</div> : null}
                        <h3 className="ml-card__title">{match.opportunity_title || 'Opportunity'}</h3>
                      </div>
                      <Badge tone={MATCH_STATUS_TONE[match.status] || 'neutral'} dot>
                        {words(match.status)}
                      </Badge>
                    </header>
                    {match.match_reasoning ? <p className="ml-card__text">{match.match_reasoning}</p> : null}
                    <ProgressBar value={match.match_score} size="sm" label="Match score" valueLabel={`${match.match_score}%`} name="Match score" />
                    {stepIdx >= 0 ? (
                      <SprintSteps
                        current={stepIdx + 1}
                        total={MATCH_STATUS_ORDER.length}
                        labels={MATCH_STATUS_ORDER.map(words)}
                        aria-label={`Placement stage: ${words(match.status)}`}
                      />
                    ) : null}
                    {match.skill_gaps && match.skill_gaps.length > 0 && (
                      <div>
                        <p className="mb-1 text-xs font-medium text-fg3">Skill gaps</p>
                        <div className="ml-tags">
                          {match.skill_gaps.map((gap, idx) => (
                            <Badge key={idx} tone="warning">{gap}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    <footer className="ml-sprintcard__foot">
                      <span>{match.introduction_sent ? <StatusBadge status="completed" label="Introduction sent" /> : null}</span>
                      <span className="ml-cell-row">
                        {!match.introduction_sent && match.status !== 'rejected' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            iconLeft={draftingIntro === match.match_id ? undefined : 'mail'}
                            onClick={() => handleDraftIntro(match.match_id)}
                            loading={draftingIntro === match.match_id}
                            disabled={draftingIntro === match.match_id}
                          >
                            Draft Intro
                          </Button>
                        )}
                        {nextStatus && match.status !== 'hired' && match.status !== 'rejected' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            iconRight="arrow-right"
                            onClick={() => handleMatchStatusUpdate(match.match_id, nextStatus)}
                            loading={updatingMatchStatus === match.match_id}
                            disabled={updatingMatchStatus === match.match_id}
                          >
                            Mark {words(nextStatus)}
                          </Button>
                        )}
                      </span>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Profile Detail Modal */}
      <Modal
        open={profileModal}
        onOpenChange={setProfileModal}
        title="Fellow Profile"
        size="lg"
        footer={<Button variant="secondary" onClick={() => setProfileModal(false)}>Close</Button>}
      >
        {selectedProfile && (
          <div className="ml-stack" style={{ gap: 20 }}>
            {selectedProfile.headline && <p className="text-lg font-semibold text-fg1">{selectedProfile.headline}</p>}

            {selectedProfile.summary && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-fg3">Professional summary</h4>
                <p className="text-sm text-fg2">{selectedProfile.summary}</p>
              </div>
            )}

            {selectedProfile.skills && (
              <div>
                <h4 className="mb-2 text-sm font-medium text-fg3">Skills</h4>
                <div className="ml-stack" style={{ gap: 8 }}>
                  {Array.isArray(selectedProfile.skills) ? (
                    selectedProfile.skills.map((skill: any, idx: number) => (
                      <div key={idx} className="ml-cell-row" style={{ flexWrap: 'wrap' }}>
                        <Badge>{typeof skill === 'string' ? skill : skill.name || skill.skill}</Badge>
                        {skill.proficiency && <span className="text-xs text-fg2">{words(skill.proficiency)}</span>}
                        {skill.evidence && <span className="text-xs text-fg3">{skill.evidence}</span>}
                      </div>
                    ))
                  ) : typeof selectedProfile.skills === 'object' ? (
                    Object.entries(selectedProfile.skills).map(([category, skills]: [string, any]) => (
                      <div key={category}>
                        <p className="mb-1 text-xs font-medium text-fg2">{words(category)}</p>
                        <div className="ml-tags">
                          {Array.isArray(skills) && skills.map((s: any, idx: number) => (
                            <Badge key={idx}>{typeof s === 'string' ? s : s.name || JSON.stringify(s)}</Badge>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : null}
                </div>
              </div>
            )}

            {selectedProfile.projects && Array.isArray(selectedProfile.projects) && selectedProfile.projects.length > 0 && (
              <div>
                <h4 className="mb-2 text-sm font-medium text-fg3">Projects</h4>
                <div className="ml-stack" style={{ gap: 12 }}>
                  {selectedProfile.projects.map((project: any, idx: number) => (
                    <div key={idx} className="rounded-lg border border-line p-3">
                      <p className="text-sm font-medium text-fg1">{project.name || `Project ${idx + 1}`}</p>
                      {project.description && <p className="mt-1 text-sm text-fg2">{project.description}</p>}
                      {project.technologies && (
                        <div className="ml-tags mt-2">
                          {project.technologies.map((tech: string, i: number) => (
                            <Badge key={i}>{tech}</Badge>
                          ))}
                        </div>
                      )}
                      {project.contribution && <p className="mt-1 text-xs text-fg3">{project.contribution}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedProfile.linkedin_summary && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-fg3">LinkedIn summary</h4>
                <p className="text-sm text-fg2">{selectedProfile.linkedin_summary}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Opportunity Confirmation */}
      <ConfirmDelete
        open={!!deletingOpp}
        onOpenChange={(o) => { if (!o) setDeletingOpp(null); }}
        entity="opportunity"
        name={deletingOpp ? `${deletingOpp.title} at ${deletingOpp.employer_name}` : undefined}
        details="All fellow matches for this opportunity will be deleted too. Fellow profiles are not affected."
        onConfirm={() => placementAPI.deleteOpportunity(deletingOpp!.id)}
        onDeleted={() => {
          toast(`Opportunity "${deletingOpp?.title}" deleted.`, 'success');
          setDeletingOpp(null);
          fetchData();
          if (selectedFellowForMatches) {
            placementAPI.getFellowMatches(selectedFellowForMatches)
              .then(res => setMatches(res.data))
              .catch(() => setMatches([]));
          }
        }}
      />

      {/* Opportunity Create/Edit Modal */}
      <Modal
        open={oppModal}
        onOpenChange={(open) => { setOppModal(open); if (!open) resetOppForm(); }}
        title={editingOpp ? 'Edit Opportunity' : 'Add Opportunity'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setOppModal(false); resetOppForm(); }}>Cancel</Button>
            <Button
              variant="primary"
              onClick={handleSaveOpportunity}
              loading={savingOpp}
              disabled={savingOpp || !oppForm.title || !oppForm.employer_name}
            >
              {editingOpp ? 'Update Opportunity' : 'Create Opportunity'}
            </Button>
          </>
        }
      >
        <div className="ml-stack" style={{ gap: 16 }}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Job title"
              type="text"
              value={oppForm.title}
              onChange={(e) => setOppForm(f => ({ ...f, title: e.target.value }))}
              placeholder="For example, Junior Frontend Developer"
              required
            />
            <TextField
              label="Employer"
              type="text"
              value={oppForm.employer_name}
              onChange={(e) => setOppForm(f => ({ ...f, employer_name: e.target.value }))}
              placeholder="Company name"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Contact email"
              type="email"
              value={oppForm.employer_contact_email}
              onChange={(e) => setOppForm(f => ({ ...f, employer_contact_email: e.target.value }))}
              placeholder="hiring@company.com"
            />
            <Select
              label="Experience level"
              value={oppForm.experience_level}
              onChange={(e) => setOppForm(f => ({ ...f, experience_level: e.target.value }))}
              options={EXPERIENCE_LEVELS}
            />
          </div>

          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
            <TextField
              label="Location"
              type="text"
              value={oppForm.location}
              onChange={(e) => setOppForm(f => ({ ...f, location: e.target.value }))}
              placeholder="For example, Lagos, Nigeria"
            />
            <div className="flex h-10 items-center">
              <Checkbox
                label="Remote OK"
                checked={oppForm.remote_ok}
                onChange={(e) => setOppForm(f => ({ ...f, remote_ok: e.target.checked }))}
              />
            </div>
          </div>

          <Textarea
            id="opp-description"
            label="Description"
            value={oppForm.description}
            onChange={(e) => setOppForm(f => ({ ...f, description: e.target.value }))}
            rows={3}
            placeholder="What the role involves"
          />

          <TextField
            label="Requirements"
            help="Separate with commas"
            type="text"
            value={oppForm.requirements}
            onChange={(e) => setOppForm(f => ({ ...f, requirements: e.target.value }))}
            placeholder="React, TypeScript, REST APIs"
          />

          <TextField
            label="Preferred skills"
            help="Separate with commas"
            type="text"
            value={oppForm.preferred_skills}
            onChange={(e) => setOppForm(f => ({ ...f, preferred_skills: e.target.value }))}
            placeholder="Next.js, Tailwind, Testing"
          />
        </div>
      </Modal>

      {/* Introduction Draft Modal */}
      <Modal
        open={introModal}
        onOpenChange={setIntroModal}
        title="Introduction Draft"
        size="lg"
        footer={<Button variant="secondary" onClick={() => setIntroModal(false)}>Close</Button>}
      >
        {introDraft && (
          <div className="ml-stack" style={{ gap: 16 }}>
            {introDraft.email_subject && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-fg3">Subject</h4>
                <p className="rounded-md border border-line bg-sunken p-2 text-sm font-medium text-fg1">{introDraft.email_subject}</p>
              </div>
            )}

            {(introDraft.email_body || introDraft.email) && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-fg3">Email body</h4>
                <div className="whitespace-pre-wrap rounded-md border border-line bg-sunken p-3 text-sm text-fg1">
                  {introDraft.email_body || introDraft.email}
                </div>
              </div>
            )}

            {introDraft.talking_points && introDraft.talking_points.length > 0 && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-fg3">Talking points</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-fg2">
                  {introDraft.talking_points.map((point: string, idx: number) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

            {introDraft.fellow_prep_notes && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-fg3">Fellow prep notes</h4>
                <p className="rounded-md border border-line p-3 text-sm text-fg2">{introDraft.fellow_prep_notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
