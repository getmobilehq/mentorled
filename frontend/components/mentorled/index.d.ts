import type * as React from 'react';

/** Every name is in `Mentorled.iconNames`. */
export type IconName = string;
export type BadgeTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger' | 'brand' | 'solid';

export interface IconProps extends React.SVGAttributes<SVGSVGElement> { name: IconName; size?: number; strokeWidth?: number; title?: string }
export declare function Icon(props: IconProps): React.ReactElement | null;
export declare const iconNames: IconName[];

export interface LogoProps extends React.ImgHTMLAttributes<HTMLImageElement> { src: string; alt?: string; height?: number }
export declare function Logo(props: LogoProps): React.ReactElement;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'ghost' | 'link' | 'danger'; loading?: boolean; size?: 'sm' | 'md' | 'lg'; iconLeft?: IconName; iconRight?: IconName; href?: string }
export declare function Button(props: ButtonProps): React.ReactElement;

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: React.ReactNode; help?: React.ReactNode; error?: React.ReactNode }
export declare function TextField(props: TextFieldProps): React.ReactElement;

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { label?: React.ReactNode; help?: React.ReactNode; error?: React.ReactNode; options?: Array<string | { value: string; label: string }> }
export declare function Select(props: SelectProps): React.ReactElement;

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: React.ReactNode }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;

export interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: string }
export declare function SearchField(props: SearchFieldProps): React.ReactElement;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> { tone?: BadgeTone; dot?: boolean; mono?: boolean }
export declare function Badge(props: BadgeProps): React.ReactElement;

export interface ChipProps extends React.HTMLAttributes<HTMLElement> { selected?: boolean; onClick?: React.MouseEventHandler }
export declare function Chip(props: ChipProps): React.ReactElement;

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> { name?: string; initials?: string; src?: string; size?: number; tone?: 'neutral' | 'brand' | 'solid' }
export declare function Avatar(props: AvatarProps): React.ReactElement;
export declare function AvatarGroup(props: React.HTMLAttributes<HTMLSpanElement>): React.ReactElement;

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> { value: number; max?: number; label?: React.ReactNode; valueLabel?: React.ReactNode; name?: string; size?: 'sm' | 'md' }
export declare function ProgressBar(props: ProgressBarProps): React.ReactElement;

export interface SprintStepsProps extends React.HTMLAttributes<HTMLOListElement> { current: number; total?: number; labels?: string[] }
export declare function SprintSteps(props: SprintStepsProps): React.ReactElement;

export interface ImageSlotProps extends React.HTMLAttributes<HTMLElement> { src?: string; alt?: string; label?: string; note?: string; ratio?: string }
export declare function ImageSlot(props: ImageSlotProps): React.ReactElement;

export interface SprintCardProps extends React.HTMLAttributes<HTMLElement> { title: string; kicker?: string; id?: string; description?: React.ReactNode; progress?: number; progressLabel?: string; meta?: string; members?: AvatarProps[]; action?: React.ReactNode }
export declare function SprintCard(props: SprintCardProps): React.ReactElement;

export interface MentorCardProps extends React.HTMLAttributes<HTMLElement> { name: string; role?: string; initials?: string; src?: string; skills?: string[]; meta?: string; slots?: string[]; onSelectSlot?: (slot: string) => void }
export declare function MentorCard(props: MentorCardProps): React.ReactElement;

export interface StatTileProps extends React.HTMLAttributes<HTMLDivElement> { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: 'default' | 'inverse' }
export declare function StatTile(props: StatTileProps): React.ReactElement;

export interface TaskCardProps extends React.HTMLAttributes<HTMLElement> { id: string; title: string; tags?: Array<string | { label: string; tone?: BadgeTone }>; assignee?: AvatarProps }
export declare function TaskCard(props: TaskCardProps): React.ReactElement;

export interface KanbanProps extends React.HTMLAttributes<HTMLDivElement> { columns: Array<{ name: string; count?: number; tasks: TaskCardProps[] }> }
export declare function Kanban(props: KanbanProps): React.ReactElement;

export interface ArtefactCardProps extends React.HTMLAttributes<HTMLElement> { title: string; sprint?: string; role?: string; src?: string; alt?: string }
export declare function ArtefactCard(props: ArtefactCardProps): React.ReactElement;

export interface PingItemProps extends React.HTMLAttributes<HTMLDivElement> { name: string; text: React.ReactNode; role?: string; time?: string; initials?: string; src?: string }
export declare function PingItem(props: PingItemProps): React.ReactElement;

export interface StandupFeedProps extends React.HTMLAttributes<HTMLElement> { messages: Array<{ name: string; initials?: string; text: string; time: string }>; onSend?: (text: string) => void; title?: string; meta?: string; placeholder?: string; sendLabel?: string }
export declare function StandupFeed(props: StandupFeedProps): React.ReactElement;

export interface SprintHeaderProps extends React.HTMLAttributes<HTMLElement> { title: string; kicker?: string; tags?: string[]; progress?: number; progressLabel?: string; action?: React.ReactNode }
export declare function SprintHeader(props: SprintHeaderProps): React.ReactElement;

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> { items: Array<{ id: string; label: string; icon?: IconName }>; active?: string; onSelect?: (id: string) => void; logoSrc?: string; cohort?: { kicker?: string; name: string; progress?: number; meta?: string[] }; mentor?: { name: string; role?: string; next?: string; initials?: string; label?: string } }
export declare function Sidebar(props: SidebarProps): React.ReactElement;

export interface NavProps extends React.HTMLAttributes<HTMLElement> { logoSrc: string; logoSrcDark?: string; links?: Array<{ label: string; href?: string }>; actions?: React.ReactNode; sticky?: boolean }
export declare function Nav(props: NavProps): React.ReactElement;

export interface HeroProps extends React.HTMLAttributes<HTMLElement> { title: React.ReactNode; eyebrow?: string; roles?: string[]; interval?: number; lead?: React.ReactNode; actions?: React.ReactNode; media?: React.ReactNode }
export declare function Hero(props: HeroProps): React.ReactElement;

export interface FeatureCardProps extends React.HTMLAttributes<HTMLElement> { title: string; media?: React.ReactNode; action?: React.ReactNode }
export declare function FeatureCard(props: FeatureCardProps): React.ReactElement;

export interface StepCardProps extends React.HTMLAttributes<HTMLElement> { n: string; title: string }
export declare function StepCard(props: StepCardProps): React.ReactElement;

export interface FAQProps extends React.HTMLAttributes<HTMLDivElement> { items: Array<{ q: string; a: React.ReactNode }>; defaultOpen?: number }
export declare function FAQ(props: FAQProps): React.ReactElement;

export interface FooterProps extends React.HTMLAttributes<HTMLElement> { columns: Array<{ title: string; links: Array<string | { label: string; href?: string }> }>; logoSrc?: string; tagline?: string; social?: Array<{ label: string; href?: string }>; legal?: string; locale?: string }
export declare function Footer(props: FooterProps): React.ReactElement;

/* ---------- operations platform ---------- */
export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral';
export type Status = 'applied' | 'pending' | 'screening' | 'in_review' | 'eligible' | 'shortlisted' | 'not_eligible' | 'not_selected' | 'accepted' | 'rejected' | 'active' | 'completed' | 'microship' | 'draft' | 'at_risk' | 'on_track' | 'watch' | 'critical' | 'submitted' | 'reviewed' | 'due' | 'late' | 'missing' | 'upcoming';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { icon: string; label: string; size?: 'sm' | 'md'; badge?: boolean }
export declare function IconButton(props: IconButtonProps): React.ReactElement;

export interface AnimatedIconProps extends React.HTMLAttributes<HTMLSpanElement> { name?: 'loader' | 'check' | 'live' | 'bell' | 'download' | 'refresh' | 'arrow'; size?: number; play?: boolean; label?: string }
export declare function AnimatedIcon(props: AnimatedIconProps): React.ReactElement;
export declare const animatedIconNames: string[];

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> { status: Status | string; label?: string }
export declare function StatusBadge(props: StatusBadgeProps): React.ReactElement;
export declare const statusNames: Status[];

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> { tabs: Array<string | { id: string; label: string; count?: number }>; active?: string; onChange?: (id: string) => void; label?: string }
export declare function Tabs(props: TabsProps): React.ReactElement;

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement> { tone?: 'info' | 'success' | 'warning' | 'danger'; title?: React.ReactNode; action?: React.ReactNode; floating?: boolean; onClose?: () => void }
export declare function Banner(props: BannerProps): React.ReactElement;

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> { title: React.ReactNode; icon?: string; action?: React.ReactNode }
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> { width?: number | string; height?: number; lines?: number }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> { page: number; pageCount: number; onChange?: (page: number) => void; summary?: React.ReactNode }
export declare function Pagination(props: PaginationProps): React.ReactElement;

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> { title: React.ReactNode; description?: React.ReactNode; meta?: React.ReactNode; actions?: React.ReactNode }
export declare function PageHeader(props: PageHeaderProps): React.ReactElement;

export interface SectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> { title?: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; flush?: boolean }
export declare function Section(props: SectionProps): React.ReactElement;

export interface MetricProps extends React.HTMLAttributes<HTMLDivElement> { label: string; value: number | string; unit?: string; note?: React.ReactNode; delta?: React.ReactNode }
export declare function Metric(props: MetricProps): React.ReactElement;

export interface AppShellProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> { nav: Array<{ title?: string; items: Array<{ id: string; label: string; icon: string; count?: number }> }>; active?: string; onSelect?: (id: string) => void; logoSrc: string; logoSrcDark?: string; user?: { name: string; role?: string }; theme?: 'light' | 'dark'; onToggleTheme?: () => void; notifications?: number; search?: React.ReactNode; product?: React.ReactNode; /** Replaces the built-in bell and user chip in the top bar (app extension). */ topActions?: React.ReactNode; contained?: boolean }
export declare function AppShell(props: AppShellProps): React.ReactElement;

export interface DataTableColumn<Row = any> { key?: string; label: string; sortable?: boolean; render?: (row: Row) => React.ReactNode; sortValue?: (row: Row) => string | number; align?: 'left' | 'right' | 'center'; width?: number | string; export?: false | ((row: Row) => string | number); actions?: boolean }
export interface DataTableProps<Row = any> extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> { columns: DataTableColumn<Row>[]; rows: Row[]; rowKey?: string | ((row: Row) => string); title?: React.ReactNode; search?: boolean; searchPlaceholder?: string; searchKeys?: string[]; filters?: React.ReactNode; toolbar?: React.ReactNode; pageSize?: number; selectable?: boolean; bulkActions?: React.ReactNode | ((keys: string[]) => React.ReactNode); exportName?: string; onExport?: (csv: string, rows: Row[]) => void; loading?: boolean; empty?: React.ReactNode; onRowClick?: (row: Row) => void }
export declare function DataTable<Row = any>(props: DataTableProps<Row>): React.ReactElement;

export interface BarChartProps extends React.HTMLAttributes<HTMLElement> { data: Array<{ label: string; value: number; value2?: number }>; series?: string[]; height?: number; max?: number; ticks?: number; format?: (n: number) => string; label?: string }
export declare function BarChart(props: BarChartProps): React.ReactElement;

export interface BarListProps extends React.HTMLAttributes<HTMLUListElement> { items: Array<{ label: string; value: number }>; max?: number; format?: (n: number) => string; label?: string }
export declare function BarList(props: BarListProps): React.ReactElement;

export interface DonutChartProps extends React.HTMLAttributes<HTMLElement> { segments: Array<{ label: string; value: number; tone?: Tone | 'brand' | 'ink' }>; size?: number; thickness?: number; centerValue?: React.ReactNode; centerLabel?: string; label?: string }
export declare function DonutChart(props: DonutChartProps): React.ReactElement;

export interface SparklineProps extends React.SVGAttributes<SVGSVGElement> { values: number[]; width?: number; height?: number; label?: string }
export declare function Sparkline(props: SparklineProps): React.ReactElement;

export interface DialogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> { title: React.ReactNode; description?: React.ReactNode; open?: boolean; onClose?: () => void; footer?: React.ReactNode; size?: 'sm' | 'md' | 'lg'; contained?: boolean }
export declare function Dialog(props: DialogProps): React.ReactElement | null;

export interface SubmissionLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> { url: string; title?: string; access?: 'ok' | 'private' | 'broken' | 'unchecked'; compact?: boolean }
export declare function SubmissionLink(props: SubmissionLinkProps): React.ReactElement;
export declare function detectSource(url: string): { id: 'github' | 'figma' | 'gdoc' | 'gsheet' | 'gdrive' | 'link' | 'invalid'; label: string; icon: string; kind: string; host: string; path: string };

export interface ScoreBarProps extends React.HTMLAttributes<HTMLDivElement> { label: string; value: number; max?: number }
export declare function ScoreBar(props: ScoreBarProps): React.ReactElement;

export interface EvaluationResultProps extends React.HTMLAttributes<HTMLDivElement> { score: number; max?: number; threshold?: number; reviewMargin?: number; outcome?: Status; criteria?: Array<{ label: string; value: number; max?: number }>; reasoning?: React.ReactNode; recommendation?: string; confidence?: number; evaluator?: string }
export declare function EvaluationResult(props: EvaluationResultProps): React.ReactElement;

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> { items: Array<{ title: string; time?: string; body?: React.ReactNode; meta?: React.ReactNode; icon?: string; tone?: Tone }> }
export declare function Timeline(props: TimelineProps): React.ReactElement;

/* ---------- progress tracking ---------- */
export interface CalendarEvent { date: string; title: string; time?: string; tone?: Tone }
export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> { events?: CalendarEvent[]; month?: string; today?: string; selected?: string; onSelect?: (date: string) => void; onMonthChange?: (month: string) => void; legend?: Array<{ label: string; tone?: Tone }>; maxPerDay?: number }
export declare function Calendar(props: CalendarProps): React.ReactElement;

export interface AgendaProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> { items: Array<{ title: string; time?: string; meta?: React.ReactNode; tone?: Tone; done?: boolean; action?: React.ReactNode }>; title?: React.ReactNode; empty?: string }
export declare function Agenda(props: AgendaProps): React.ReactElement;

export interface WeekTrackProps extends Omit<React.HTMLAttributes<HTMLOListElement>, 'onSelect'> { weeks: Array<{ value?: number; flag?: string }>; current: number; selected?: number; onSelect?: (week: number) => void; label?: string }
export declare function WeekTrack(props: WeekTrackProps): React.ReactElement;

export interface LineChartProps extends React.HTMLAttributes<HTMLElement> { labels: string[]; series: Array<{ name: string; values: Array<number | null>; tone?: 'brand' | 'ink' | 'info' | 'warning' | 'danger' | 'neutral'; dashed?: boolean }>; height?: number; min?: number; max?: number; ticks?: number; format?: (n: number) => string | number; label?: string }
export declare function LineChart(props: LineChartProps): React.ReactElement;

export interface DeltaProps extends React.HTMLAttributes<HTMLSpanElement> { value: string | number; dir?: 'up' | 'down' | 'flat'; good?: boolean; label?: string }
export declare function Delta(props: DeltaProps): React.ReactElement;

export interface WeekReportProps extends React.HTMLAttributes<HTMLElement> { week: number; range?: string; status?: Status; summary?: string; stats?: Array<{ label: string; value: React.ReactNode; delta?: string; good?: boolean }>; note?: React.ReactNode; author?: string; action?: React.ReactNode }
export declare function WeekReport(props: WeekReportProps): React.ReactElement;
