import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import ApexCharts, { ApexOptions } from 'apexcharts';
import ApexMaps from 'apexmaps';
import ApexTree, { NestedNode, TreeOptions } from 'apextree';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Summary } from '../../../shared/components/summary/summary';

interface OrgNodeData {
  imageURL?: string;
  avatar?: string;
  name: string;
  title?: string;
  role?: string;
  subtitle?: string;
  department?: string;
  badge?: {
    text: string;
    color?: string;
    textColor?: string;
  };
  accentColor?: string;
}

interface OrgTreeNode {
  id: string;
  data: OrgNodeData;
  children?: OrgTreeNode[];
}

@Component({
  selector: 'app-dashboard',
  imports: [Summary, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements AfterViewInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly themeService = inject(ThemeService);
  private readonly translateService = inject(TranslateService);
  private readonly fallbackUserName = toSignal(this.translateService.stream('common.you'), {
    initialValue: '',
  });

  readonly currentUserName = computed(() => {
    const user = this.authService.currentUser();
    return user?.fullName || user?.username || this.fallbackUserName();
  });
  @ViewChild('chartMonthlyOverview') chartMonthlyOverviewRef!: ElementRef<HTMLDivElement>;
  @ViewChild('chartDepartmentCategories') chartDepartmentCategoriesRef!: ElementRef<HTMLDivElement>;
  @ViewChild('chartEmployeeOrgTree') chartEmployeeOrgTreeRef!: ElementRef<HTMLDivElement>;
  @ViewChild('apexMapContainer') apexMapContainerRef!: ElementRef<HTMLDivElement>;

  private monthlyChart: ApexCharts | null = null;
  private departmentChart: ApexCharts | null = null;
  private orgTree: ApexTree | null = null;
  private globalMap: ApexMaps | null = null;
  private viewReady = false;

  constructor() {
    effect(() => {
      this.themeService.currentTheme();
      this.themeService.currentPalette();
      if (this.viewReady) {
        this.renderAllVisuals();
      }
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderAllVisuals();
  }

  private renderAllVisuals(): void {
    this.renderMonthlyWorkforceOverviewChart();
    this.renderDepartmentCategoriesDonutChart();
    this.initEmployeeOrgChart();
    this.initApexMap();
  }

  ngOnDestroy(): void {
    this.monthlyChart?.destroy();
    this.monthlyChart = null;

    this.departmentChart?.destroy();
    this.departmentChart = null;

    this.orgTree?.destroy();
    this.orgTree = null;

    this.globalMap?.destroy();
    this.globalMap = null;
  }

  /* 1. Monthly Sales & Workforce Overview Chart */
  private renderMonthlyWorkforceOverviewChart(): void {
    const container = this.chartMonthlyOverviewRef?.nativeElement;
    if (!container) return;

    this.monthlyChart?.destroy();
    this.monthlyChart = null;
    container.innerHTML = '';

    const isDark = this.themeService.isDark();
    const isMulti = this.themeService.isMulti();

    const options: ApexOptions = {
      series: [
        {
          name: 'Sales Revenue ($K)',
          data: [300, 320, 420, 520, 470, 650, 620, 820, 940, 1150, 880, 950],
        },
      ],
      chart: {
        type: 'bar',
        height: 260,
        width: '100%',
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        toolbar: { show: false },
      },
      plotOptions: {
        bar: {
          columnWidth: '65%',
          borderRadius: 8,
          borderRadiusApplication: 'end',
          distributed: true,
        },
      },
      colors: isMulti
        ? [
            '#93C5FD',
            '#E9D5FF',
            '#A7F3D0',
            '#FDE68A',
            '#FBCFE8',
            '#A5F3FC',
            '#FED7AA',
            '#C7D2FE',
            '#D9F99D',
            '#DDD6FE',
            '#FECDD3',
            '#99F6E4',
          ]
        : isDark
          ? [
              '#433c36',
              '#4a423c',
              '#544b44',
              '#61554c',
              '#5a4f47',
              '#706154',
              '#6b5c50',
              '#8c725a',
              '#a88766',
              '#d4b08a',
              '#997b5f',
              '#ad8c6b',
            ]
          : [
              '#dfd7d2',
              '#d8cfc9',
              '#cfc4bc',
              '#c4b5ab',
              '#c9bcb3',
              '#b5a094',
              '#b9a599',
              '#9e8173',
              '#876456',
              '#4d201d',
              '#947466',
              '#7d5a4d',
            ],
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          type: 'vertical',
          shadeIntensity: 0.28,
          gradientToColors: isMulti
            ? [
                '#3B82F6',
                '#8B5CF6',
                '#10B981',
                '#F59E0B',
                '#EC4899',
                '#06B6D4',
                '#F97316',
                '#6366F1',
                '#84CC16',
                '#9333EA',
                '#F43F5E',
                '#0D9488',
              ]
            : isDark
              ? [
                  '#5c534b',
                  '#665c53',
                  '#75695e',
                  '#877668',
                  '#7d6e61',
                  '#9c8673',
                  '#947f6d',
                  '#bd9c7c',
                  '#d4b08a',
                  '#f0d5b4',
                  '#c4a282',
                  '#dbb894',
                ]
              : [
                  '#b8aca5',
                  '#b0a29a',
                  '#a39389',
                  '#948175',
                  '#9c8b80',
                  '#856e61',
                  '#8a7366',
                  '#705245',
                  '#5e3c30',
                  '#361412',
                  '#694a3e',
                  '#57352b',
                ],
          inverseColors: false,
          opacityFrom: 0.95,
          opacityTo: 0.85,
          stops: [0, 100],
        },
      },
      legend: { show: false },
      dataLabels: { enabled: false },
      xaxis: {
        categories: [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ],
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          style: {
            colors: isDark ? (isMulti ? '#a1a1aa' : '#a89f96') : isMulti ? '#94A3B8' : '#786b66',
            fontSize: '11px',
            fontWeight: 500,
          },
        },
      },
      yaxis: {
        min: 0,
        max: 1400,
        tickAmount: 4,
        labels: {
          formatter: (val: number) => (val >= 1000 ? `$${(val / 1000).toFixed(1)}M` : `$${val}K`),
          style: {
            colors: isDark ? (isMulti ? '#a1a1aa' : '#a89f96') : isMulti ? '#94A3B8' : '#786b66',
            fontSize: '11px',
          },
        },
      },
      grid: {
        borderColor: isDark ? (isMulti ? '#27272a' : '#2f2b27') : isMulti ? '#CBD5E1' : '#e4dcd7',
        strokeDashArray: 4,
        padding: {
          left: 10,
          right: -10,
          top: 0,
          bottom: 0,
        },
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
      },
      tooltip: {
        theme: isDark ? 'dark' : 'light',
        y: { formatter: (val: number) => `$${val},000 Revenue` },
      },
    };

    this.monthlyChart = new ApexCharts(container, options);
    this.monthlyChart.render();
  }

  /* 2. Department Categories Donut Chart */
  private renderDepartmentCategoriesDonutChart(): void {
    const container = this.chartDepartmentCategoriesRef?.nativeElement;
    if (!container) return;

    this.departmentChart?.destroy();
    this.departmentChart = null;
    container.innerHTML = '';

    const isDark = this.themeService.isDark();
    const isMulti = this.themeService.isMulti();

    const options: ApexOptions = {
      series: [32, 22, 16, 10, 8, 7, 5],
      chart: {
        type: 'donut',
        height: 200,
        fontFamily: 'Plus Jakarta Sans, sans-serif',
      },
      labels: [
        'Baristas & Service',
        'Kitchen & Culinary',
        'Store Managers',
        'Delivery & Dispatch',
        'Warehouse & Supply',
        'Marketing & Care',
        'HQ & Ops',
      ],
      colors: isMulti
        ? ['#60A5FA', '#C084FC', '#34D399', '#FBBF24', '#F472B6', '#38BDF8', '#A78BFA']
        : isDark
          ? ['#d4b08a', '#9e5848', '#635b54', '#e8d5b7', '#b88454', '#8a8178', '#6b2f2a']
          : ['#4d201d', '#8f5738', '#c99b68', '#59524c', '#9c8d82', '#7a393a', '#d1c6be'],
      legend: { show: false },
      dataLabels: { enabled: false },
      stroke: { width: 2, colors: [isDark ? (isMulti ? '#1e1e24' : '#1b1917') : '#FFFFFF'] },
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Employees',
                fontSize: '11px',
                fontWeight: 600,
                color: isDark ? (isMulti ? '#94a3b8' : '#a89f96') : isMulti ? '#64748B' : '#635652',
                formatter: () => '1,248',
              },
              value: {
                fontSize: '18px',
                fontWeight: 800,
                color: isDark ? (isMulti ? '#f4f4f5' : '#f5f1ec') : isMulti ? '#0F172A' : '#1f1715',
                offsetY: 2,
              },
            },
          },
        },
      },
      tooltip: {
        theme: isDark ? 'dark' : 'light',
      },
    };

    this.departmentChart = new ApexCharts(container, options);
    this.departmentChart.render();
  }

  /* 3. Employee Organizational Hierarchy (ApexTree) */
  private initEmployeeOrgChart(): void {
    const container = this.chartEmployeeOrgTreeRef?.nativeElement;
    if (!container) return;

    this.orgTree?.destroy();
    this.orgTree = null;

    const isDark = this.themeService.isDark();
    const isMulti = this.themeService.isMulti();

    const ceoAccent = isMulti ? '#2563EB' : isDark ? '#d4b08a' : '#4d201d';
    const ceoBadge = isMulti
      ? { text: 'CEO', color: '#EEF2FF', textColor: '#1E40AF' }
      : isDark
        ? { text: 'CEO', color: '#2d2520', textColor: '#f0dfd0' }
        : { text: 'CEO', color: '#f7efed', textColor: '#4d201d' };
    const opsAccent = isMulti ? '#10B981' : isDark ? '#d8c5aa' : '#5a4636';
    const opsBadgeBg = isMulti ? '#ECFDF5' : isDark ? '#2b2620' : '#f3f2ef';
    const opsBadgeText = isMulti ? '#065F46' : isDark ? '#e6dac4' : '#3d3730';
    const rdAccent = isMulti ? '#F59E0B' : isDark ? '#dfb47e' : '#8c5a37';
    const rdBadgeBg = isMulti ? '#FFF7ED' : isDark ? '#2b251d' : '#faf1e8';
    const rdBadgeText = isMulti ? '#9A3412' : isDark ? '#ebcaa0' : '#824420';
    const supAccent = isMulti ? '#0284C7' : isDark ? '#b8afa6' : '#526163';
    const supBadgeBg = isMulti ? '#F0F9FF' : isDark ? '#262422' : '#f2f4f4';
    const supBadgeText = isMulti ? '#075985' : isDark ? '#cfc7be' : '#3b484a';
    const hrAccent = isMulti ? '#EC4899' : isDark ? '#d1988c' : '#7d342f';
    const hrBadgeBg = isMulti ? '#FCEEF3' : isDark ? '#2a2220' : '#f9efee';
    const hrBadgeText = isMulti ? '#9D174D' : isDark ? '#e0b5ab' : '#7d342f';

    const orgData: OrgTreeNode = {
      id: 'ceo',
      data: {
        imageURL:
          'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
        name: 'Tristan Nguyen',
        title: 'Chief Executive Officer',
        subtitle: 'Executive Team',
        badge: ceoBadge,
        accentColor: ceoAccent,
      },
      children: [
        {
          id: 'vp_ops',
          data: {
            imageURL:
              'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
            name: 'Elena Rostova',
            title: 'VP, Retail & Operations',
            subtitle: 'Store Operations',
            badge: { text: 'VP', color: opsBadgeBg, textColor: opsBadgeText },
            accentColor: opsAccent,
          },
          children: [
            {
              id: 'mgr_nam',
              data: {
                imageURL:
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
                name: 'Pham Hoang Nam',
                title: 'Flagship Store Manager',
                subtitle: 'Outlet #01 Central',
                badge: {
                  text: 'Outlet 01',
                  color: opsBadgeBg,
                  textColor: opsBadgeText,
                },
                accentColor: opsAccent,
              },
            },
            {
              id: 'mgr_rossi',
              data: {
                imageURL:
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
                name: 'Marco Rossi',
                title: 'Bistro General Manager',
                subtitle: 'Outlet #04 Skyline',
                badge: {
                  text: 'Outlet 04',
                  color: opsBadgeBg,
                  textColor: opsBadgeText,
                },
                accentColor: opsAccent,
              },
            },
          ],
        },
        {
          id: 'dir_culinary',
          data: {
            imageURL:
              'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&auto=format&fit=crop&q=80',
            name: 'David Kim',
            title: 'Director, Culinary & R&D',
            subtitle: 'Culinary & Beverage',
            badge: { text: 'R&D', color: rdBadgeBg, textColor: rdBadgeText },
            accentColor: rdAccent,
          },
          children: [
            {
              id: 'barista_lead',
              data: {
                imageURL:
                  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&auto=format&fit=crop&q=80',
                name: 'Nguyen Van An',
                title: 'Master Barista & Quality Lead',
                subtitle: 'Beverage R&D',
                badge: {
                  text: 'Barista',
                  color: rdBadgeBg,
                  textColor: rdBadgeText,
                },
                accentColor: rdAccent,
              },
            },
            {
              id: 'pastry_lead',
              data: {
                imageURL:
                  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
                name: 'Emily Watson',
                title: 'Head Pastry Chef',
                subtitle: 'Central Bakery',
                accentColor: rdAccent,
              },
            },
          ],
        },
        {
          id: 'head_supply',
          data: {
            imageURL:
              'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&auto=format&fit=crop&q=80',
            name: 'Sophia Chen',
            title: 'Head of Supply Chain',
            subtitle: 'Logistics & Supply',
            badge: { text: 'Logistics', color: supBadgeBg, textColor: supBadgeText },
            accentColor: supAccent,
          },
          children: [
            {
              id: 'logistics_mgr',
              data: {
                imageURL:
                  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&auto=format&fit=crop&q=80',
                name: 'Michael Chang',
                title: 'Logistics Superintendent',
                subtitle: 'Central Warehouse',
                accentColor: supAccent,
              },
            },
          ],
        },
        {
          id: 'chro',
          data: {
            imageURL:
              'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80',
            name: 'Marcus Vance',
            title: 'Chief People Officer',
            subtitle: 'People & Culture',
            badge: { text: 'CPO', color: hrBadgeBg, textColor: hrBadgeText },
            accentColor: hrAccent,
          },
          children: [
            {
              id: 'hr_mgr',
              data: {
                imageURL:
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
                name: 'Le Thi Mai',
                title: 'Head of Talent',
                subtitle: 'Recruitment HQ',
                accentColor: hrAccent,
              },
            },
          ],
        },
      ],
    };

    container.innerHTML = '';
    const isMobile = window.innerWidth < 768;
    const isSmallMobile = window.innerWidth < 576;

    const options = {
      contentKey: 'data',
      width: '100%' as unknown as number,
      height: isSmallMobile ? 380 : isMobile ? 440 : 540,
      nodeWidth: isSmallMobile ? 220 : 260,
      nodeHeight: isSmallMobile ? 72 : 78,
      childrenSpacing: isSmallMobile ? 45 : 70,
      siblingSpacing: isSmallMobile ? 18 : 30,
      direction: 'top',
      edgeStyle: 'orthogonal',
      edgeWidth: 2,
      edgeColor: isDark ? (isMulti ? '#334155' : '#4a433d') : isMulti ? '#cbd5e1' : '#d1c7c1',
      edgeColorHover: ceoAccent,
      canvasStyle: 'background: transparent;',
      enableBorders: false,
      enableZoomPan: true,
      enableToolbar: true,
      enableSearch: true,
      enableBreadcrumb: true,
      enableSelection: 'single',
      nodeTemplate: (rawContent: unknown) => {
        const content = rawContent as OrgNodeData | null | undefined;
        if (!content) return '';
        const accent = content.accentColor || ceoAccent;
        const badge = content.badge;
        const badgeHtml = badge
          ? `<span style="background-color: ${badge.color || (isDark ? '#2d2520' : '#f7efed')}; color: ${badge.textColor || accent}; padding: 2px 6px; border-radius: 10px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; display: inline-block; flex-shrink: 0;">${badge.text}</span>`
          : '';
        const image =
          content.imageURL ||
          content.avatar ||
          `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(content.name)}`;
        const cardBg = isDark ? (isMulti ? '#181b24' : '#211e1b') : '#ffffff';
        const cardBorder = isDark
          ? isMulti
            ? '#2c3345'
            : '#3a342f'
          : isMulti
            ? '#cbd5e1'
            : '#dfd6d1';
        const avatarBg = isDark ? '#2c2723' : '#f1f5f9';
        const avatarBorder = isDark ? '#3a342f' : '#ffffff';
        const nameColor = isDark ? '#f5f1ec' : isMulti ? '#0f172a' : '#1f1715';
        const titleColor = isDark ? '#cfc6bd' : isMulti ? '#334155' : '#4a3e3b';
        const subColor = isDark ? '#9c9288' : isMulti ? '#64748b' : '#786b66';

        return `
          <div class="apextree-sleek-card" style="width: 256px; height: 76px; background-color: ${cardBg}; border: 1px solid ${cardBorder}; border-left: 4px solid ${accent}; border-radius: 12px; padding: 8px 10px; display: flex; align-items: center; gap: 10px; box-sizing: border-box; font-family: 'Plus Jakarta Sans', -apple-system, sans-serif; overflow: hidden;">
            <div style="width: 44px; height: 44px; flex-shrink: 0; border-radius: 50%; overflow: hidden; border: 2px solid ${avatarBorder}; background-color: ${avatarBg};">
              <img src="${image}" alt="${content.name}" style="width: 100%; height: 100%; object-fit: cover; display: block;">
            </div>
            <div style="flex-grow: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; overflow: hidden;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-bottom: 2px;">
                <h4 style="font-size: 13px; font-weight: 700; color: ${nameColor}; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; font-family: 'Plus Jakarta Sans', sans-serif;">${content.name}</h4>
                ${badgeHtml}
              </div>
              <div style="font-size: 11px; font-weight: 600; color: ${titleColor}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.25; font-family: 'Plus Jakarta Sans', sans-serif;">${content.title || content.role || ''}</div>
              <div style="font-size: 10px; font-weight: 500; color: ${subColor}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; font-family: 'Plus Jakarta Sans', sans-serif;">${content.subtitle || content.department || ''}</div>
            </div>
          </div>
        `;
      },
    } as Partial<TreeOptions>;

    this.orgTree = new ApexTree(container, options);
    this.orgTree.render(orgData as unknown as NestedNode);
  }

  /* 4. Global Workforce & Location Distribution Map (ApexMaps) */
  private initApexMap(): void {
    const container = this.apexMapContainerRef?.nativeElement;
    if (!container) return;

    this.globalMap?.destroy();
    this.globalMap = null;
    container.innerHTML = '';

    const isDark = this.themeService.isDark();
    const isMulti = this.themeService.isMulti();

    const sphereFill = isMulti ? (isDark ? '#131722' : '#f6f9fc') : isDark ? '#121110' : '#f7f5f3';

    const noDataColor = isMulti ? (isDark ? '#252b3b' : '#e8edf4') : isDark ? '#262320' : '#ebe5e1';

    const outlineColor = isDark ? (isMulti ? '#131722' : '#121110') : '#ffffff';

    const scaleColors = isMulti
      ? isDark
        ? ['#1e3a5f', '#25548a', '#3b82f6', '#60a5fa', '#93c5fd']
        : ['#e3eef9', '#aed1e7', '#5ba3d0', '#1c6bb0', '#08306b']
      : isDark
        ? ['#453730', '#6b4d3f', '#94664d', '#bd8d68', '#dfc09a']
        : ['#eadbd5', '#d4b3a6', '#b27d69', '#804538', '#4d201d'];

    const data = [
      { name: 'United States of America', value: 63 },
      { name: 'Canada', value: 41 },
      { name: 'Brazil', value: 72 },
      { name: 'Argentina', value: 38 },
      { name: 'United Kingdom', value: 84 },
      { name: 'France', value: 77 },
      { name: 'Germany', value: 69 },
      { name: 'Nigeria', value: 55 },
      { name: 'Egypt', value: 48 },
      { name: 'India', value: 66 },
      { name: 'China', value: 71 },
      { name: 'Japan', value: 80 },
      { name: 'Australia', value: 59 },
      { name: 'Russia', value: 44 },
    ];

    this.globalMap = new ApexMaps(container, {
      chart: { height: 560 },
      geo: {
        map: 'world/countries@110m',
        view: { fit: [-180, -58, 180, 84], padding: 10 },
        sphere: { show: true, fill: sphereFill, stroke: 'transparent' },
      },
      series: [
        {
          name: 'Index',
          joinBy: 'name',
          data,
          scale: {
            type: 'quantile',
            classes: 5,
            palette: scaleColors,
            nullColor: noDataColor,
          },
          stroke: { color: outlineColor, width: 0.6, opacity: 1 },
        } as Record<string, unknown>,
      ],
      legend: {
        title: 'Composite index',
        align: 'center',
        style: 'palette' as 'auto',
        marker: true,
      },
      dataLabels: {
        enabled: true,
        minFeatureArea: 700,
        formatter: ({ name }) => name ?? '',
        style: {
          fontSize: 11,
          fontWeight: 600,
          color: isDark ? '#f5f1ec' : isMulti ? '#0f172a' : '#1f1715',
          halo: true,
          haloWidth: isDark ? 2.2 : 2.6,
          haloColor: isDark ? (isMulti ? '#131722' : '#121110') : '#ffffff',
        } as Record<string, unknown>,
      },
    });

    this.globalMap.render();
  }
}
