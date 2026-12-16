import * as React from 'react';
import styles from './Ofrflw.module.scss';
import type { IOfrflwProps, IOfferRequest } from './IOfrflwProps';

const sampleRequests: IOfferRequest[] = [
  {
    requestId: 'OFR-1001',
    batchId: 'BAT-001',
    customerName: 'Acme Technologies',
    offerName: 'Cloud Modernization',
    vendor: 'Microsoft',
    estimatedValue: 500000,
    submittedDate: '2026-12-10',
    status: 'Pending Approval'
  },
  {
    requestId: 'OFR-1002',
    batchId: 'BAT-002',
    customerName: 'Global Systems',
    offerName: 'Software Licensing',
    vendor: 'Adobe',
    estimatedValue: 800000,
    submittedDate: '2026-12-11',
    status: 'Approved'
  },
  {
    requestId: 'OFR-1003',
    batchId: 'BAT-003',
    customerName: 'Nova Solutions',
    offerName: 'Infrastructure Upgrade',
    vendor: 'AWS',
    estimatedValue: 300000,
    submittedDate: '2026-12-12',
    status: 'Rejected'
  }
];

const statusFilters: Array<'All' | IOfferRequest['status']> = [
  'All',
  'Draft',
  'Submitted',
  'Pending Approval',
  'Approved',
  'Rejected'
];

const getUserInitials = (displayName: string): string => {
  const cleaned = displayName.replace(/,/g, ' ').trim();
  if (!cleaned) {
    return 'DU';
  }
  const parts = cleaned.split(/\s+/).filter((p) => p.length > 0);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
};

const Ofrflw: React.FC<IOfrflwProps> = (props) => {
  const [activePage, setActivePage] = React.useState<string>('Home');
  const [requests, setRequests] = React.useState<IOfferRequest[]>(sampleRequests);
  const [search, setSearch] = React.useState<string>('');
  const [statusFilter, setStatusFilter] = React.useState<'All' | IOfferRequest['status']>('All');

  const [customerName, setCustomerName] = React.useState<string>('');
  const [offerName, setOfferName] = React.useState<string>('');
  const [vendor, setVendor] = React.useState<string>('Microsoft');
  const [batchId, setBatchId] = React.useState<string>('BAT-004');
  const [estimatedValue, setEstimatedValue] = React.useState<string>('450000');
  const [formError, setFormError] = React.useState<string>('');

  const topNavigation: string[] = [
    'Home',
    'All Requests',
    'My Requests',
    'Approvals',
    'How It Works',
    'Resources',
    'Insights',
    'Support'
  ];

  const statusClassMap: Record<IOfferRequest['status'], string> = {
    'Draft': styles.statusDraft,
    'Submitted': styles.statusSubmitted,
    'Pending Approval': styles.statusPending,
    'Approved': styles.statusApproved,
    'Rejected': styles.statusRejected
  };

  const navigateTo = (page: string): void => {
    setActivePage(page);
    setFormError('');
  };

  const handleButtonNav = (
    event: React.MouseEvent<HTMLButtonElement>,
    page: string
  ): void => {
    event.stopPropagation();
    navigateTo(page);
  };

  const filteredRequests = requests.filter((request) => {
    if (activePage === 'All Requests' && statusFilter !== 'All' && request.status !== statusFilter) {
      return false;
    }

    const text = search.trim().toLowerCase();
    if (!text) {
      return true;
    }

    return (
      request.requestId.toLowerCase().indexOf(text) !== -1 ||
      request.batchId.toLowerCase().indexOf(text) !== -1 ||
      request.customerName.toLowerCase().indexOf(text) !== -1 ||
      request.offerName.toLowerCase().indexOf(text) !== -1 ||
      request.vendor.toLowerCase().indexOf(text) !== -1
    );
  });

  const createOfferRequest = (targetStatus: 'Draft' | 'Pending Approval'): void => {
    const trimmedCustomer = customerName.trim();
    const trimmedOffer = offerName.trim();
    const trimmedVendor = vendor.trim();
    const trimmedBatch = batchId.trim() || 'BAT-NEW';
    const numericValue = Number(estimatedValue);

    if (!trimmedCustomer || !trimmedOffer || !trimmedVendor || !Number.isFinite(numericValue) || numericValue <= 0) {
      setFormError('Please enter Customer Name, Offer Name, Vendor, and a valid positive Estimated Value.');
      return;
    }

    const newRequest: IOfferRequest = {
      requestId: `OFR-${Math.floor(1000 + (Date.now() % 9000))}`,
      batchId: trimmedBatch,
      customerName: trimmedCustomer,
      offerName: trimmedOffer,
      vendor: trimmedVendor,
      estimatedValue: Math.round(numericValue),
      submittedDate: new Date().toISOString().slice(0, 10),
      status: targetStatus
    };

    setRequests((previous) => [newRequest, ...previous]);
    setCustomerName('');
    setOfferName('');
    setEstimatedValue('450000');
    setFormError('');
    setStatusFilter('All');
    setActivePage('All Requests');
  };

  const updateStatus = (
    event: React.MouseEvent<HTMLButtonElement>,
    requestId: string,
    nextStatus: IOfferRequest['status']
  ): void => {
    event.stopPropagation();
    setRequests((previous) =>
      previous.map((item) =>
        item.requestId === requestId ? { ...item, status: nextStatus } : item
      )
    );
  };

  const countStatus = (status: IOfferRequest['status']): number => {
    return requests.filter((r) => r.status === status).length;
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const sumPipelineValue = (status?: IOfferRequest['status']): number => {
    return requests
      .filter((r) => !status || r.status === status)
      .reduce((total, item) => total + item.estimatedValue, 0);
  };

  const approvalQueue = requests.filter((r) => r.status === 'Pending Approval');
  const myRequests = requests.filter(
    (r) => r.status === 'Draft' || r.status === 'Submitted' || r.status === 'Pending Approval'
  );
  const showRequestsTable = activePage === 'Home' || activePage === 'All Requests';
  const displayName = props.userDisplayName || 'Demo User';
  const userInitials = getUserInitials(displayName);

  const vendorTotals: Array<{ vendor: string; count: number; value: number }> = [];
  requests.forEach((item) => {
    const existing = vendorTotals.filter((v) => v.vendor === item.vendor)[0];
    if (existing) {
      existing.count += 1;
      existing.value += item.estimatedValue;
    } else {
      vendorTotals.push({
        vendor: item.vendor,
        count: 1,
        value: item.estimatedValue
      });
    }
  });

  return (
    <div className={styles.app}>
      <header className={styles.topNav}>
        <div className={styles.topNavLeft}>
          <button
            type="button"
            className={styles.brandButton}
            onClick={(event) => handleButtonNav(event, 'Home')}
          >
            <span className={styles.brandPrimary}>OfferFlow</span>
            <span className={styles.brandDivider} aria-hidden="true">|</span>
            <span className={styles.brandSecondary}>CapTech</span>
          </button>

          <nav className={styles.topLinks} aria-label="Primary portal navigation">
            {topNavigation.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  activePage === item || (activePage === 'Create Request' && item === 'All Requests')
                    ? styles.activeTopLink
                    : styles.topLink
                }
                onClick={(event) => handleButtonNav(event, item)}
              >
                <span>{item}</span>
                {item === 'Approvals' && approvalQueue.length > 0 && (
                  <span className={styles.navCount}>{approvalQueue.length}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className={styles.topNavRight}>
          <div className={styles.topSearchBox}>
            <svg
              className={styles.searchIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              aria-label="Search requests, offers, or FAQs"
              placeholder="Search requests, vendors..."
              value={search}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !showRequestsTable) {
                  navigateTo('All Requests');
                }
              }}
            />
          </div>

          <div
            className={styles.avatarBadge}
            title={displayName}
            aria-label={`Signed in as ${displayName}`}
          >
            {userInitials}
          </div>
        </div>
      </header>

      {activePage === 'Home' && (
        <React.Fragment>
          <section className={styles.heroBanner}>
            <div className={styles.heroInner}>
              <div className={styles.heroContent}>
                <span className={styles.heroEyebrow}>Enterprise Offer Workspace</span>
                <h1>Enterprise Offers Portal</h1>
                <div className={styles.heroAccentLine} aria-hidden="true" />
                <p>
                  A single place to create, submit, and track enterprise offer requests across vendors and approval stages.
                </p>
              </div>

              <div className={styles.heroSpotlight}>
                <div className={styles.spotlightHeader}>
                  <span>Live Snapshot</span>
                  <button
                    type="button"
                    className={styles.spotlightAction}
                    onClick={(event) => handleButtonNav(event, 'Create Request')}
                  >
                    + New Offer
                  </button>
                </div>

                <div className={styles.spotlightMetrics}>
                  <div>
                    <strong>{requests.length}</strong>
                    <span>Total Offers</span>
                  </div>
                  <div>
                    <strong>{approvalQueue.length}</strong>
                    <span>Pending</span>
                  </div>
                  <div>
                    <strong>{formatCurrency(sumPipelineValue())}</strong>
                    <span>Pipeline</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.heroCardsSection}>
            <div className={styles.actionCardsGrid}>
              <button
                type="button"
                className={`${styles.actionCard} ${styles.actionCardBlue}`}
                onClick={(event) => handleButtonNav(event, 'Create Request')}
              >
                <div className={`${styles.actionIconWrap} ${styles.iconBlue}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </div>

                <div className={styles.actionText}>
                  <h3>Add Request</h3>
                  <p>Create and configure a new offer request.</p>
                </div>

                <span className={`${styles.actionArrow} ${styles.arrowBlue}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>

              <button
                type="button"
                className={`${styles.actionCard} ${styles.actionCardGreen}`}
                onClick={(event) => handleButtonNav(event, 'All Requests')}
              >
                <div className={`${styles.actionIconWrap} ${styles.iconGreen}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="M19.5 19.5l-3.5-3.5" strokeLinecap="round" />
                  </svg>
                </div>

                <div className={styles.actionText}>
                  <h3>Track Requests</h3>
                  <p>Check status and details of your submitted requests.</p>
                </div>

                <span className={`${styles.actionArrow} ${styles.arrowGreen}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>

              <button
                type="button"
                className={`${styles.actionCard} ${styles.actionCardAmber}`}
                onClick={(event) => handleButtonNav(event, 'Approvals')}
              >
                <div className={`${styles.actionIconWrap} ${styles.iconAmber}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2.5" />
                    <path d="M4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>

                <div className={styles.actionText}>
                  <h3>Review Approvals</h3>
                  <p>
                    {approvalQueue.length > 0
                      ? `${approvalQueue.length} pending approval · Manage workflow decisions.`
                      : 'Review and manage approval decisions.'}
                  </p>
                </div>

                <span className={`${styles.actionArrow} ${styles.arrowAmber}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            </div>
          </section>

          <section className={styles.pageContainer}>
            <div className={styles.quickLinksStrip}>
              <button
                type="button"
                className={styles.quickLinkItem}
                onClick={(event) => handleButtonNav(event, 'How It Works')}
              >
                <span className={`${styles.quickIcon} ${styles.quickIconBlue}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <h4>How It Works</h4>
                  <p>Understand the end-to-end offer request lifecycle.</p>
                </div>
              </button>

              <button
                type="button"
                className={styles.quickLinkItem}
                onClick={(event) => handleButtonNav(event, 'Resources')}
              >
                <span className={`${styles.quickIcon} ${styles.quickIconTeal}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <rect x="5" y="3" width="14" height="18" rx="2" />
                    <path d="M9 8h6M9 12h6M9 16h4" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <h4>Guidelines & Templates</h4>
                  <p>Access program guidelines, pricing rules & checklists.</p>
                </div>
              </button>

              <button
                type="button"
                className={styles.quickLinkItem}
                onClick={(event) => handleButtonNav(event, 'Support')}
              >
                <span className={`${styles.quickIcon} ${styles.quickIconIndigo}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <h4>FAQs</h4>
                  <p>Get answers to common submission & approval questions.</p>
                </div>
              </button>

              <button
                type="button"
                className={styles.quickLinkItem}
                onClick={(event) => handleButtonNav(event, 'Insights')}
              >
                <span className={`${styles.quickIcon} ${styles.quickIconSlate}`} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                    <path d="M4 19h16M7 16V9M12 16V5M17 16v-4" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <h4>Pipeline Insights</h4>
                  <p>View live vendor totals and approval metrics.</p>
                </div>
              </button>
            </div>

            <div className={styles.stats}>
              <div className={styles.statCard}>
                <p>Total Requests</p>
                <h2>{requests.length}</h2>
              </div>

              <div className={styles.statCard}>
                <p>Pending Approval</p>
                <h2>{countStatus('Pending Approval')}</h2>
              </div>

              <div className={styles.statCard}>
                <p>Approved</p>
                <h2>{countStatus('Approved')}</h2>
              </div>

              <div className={styles.statCard}>
                <p>Pipeline Value</p>
                <h2>{formatCurrency(sumPipelineValue())}</h2>
              </div>
            </div>
          </section>
        </React.Fragment>
      )}

      {activePage !== 'Home' && (
        <section className={styles.subPageHeader}>
          <div className={styles.subPageHeaderInner}>
            <div>
              <span className={styles.breadcrumb}>OfferFlow Portal / {activePage}</span>
              <h1>{activePage}</h1>
            </div>

            {activePage !== 'Create Request' && (
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={(event) => handleButtonNav(event, 'Create Request')}
              >
                + Add Request
              </button>
            )}
          </div>
        </section>
      )}

      <main className={styles.pageContainer}>
        {showRequestsTable && (
          <section className={styles.panelCard}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Offer Requests</h2>
                <p className={styles.panelSubtext}>
                  Showing {filteredRequests.length} of {requests.length} requests
                </p>
              </div>

              <div className={styles.tableActions}>
                <input
                  type="search"
                  aria-label="Filter offer requests table"
                  placeholder="Filter by ID, batch, customer, offer or vendor..."
                  value={search}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={(event) => handleButtonNav(event, 'Create Request')}
                >
                  + New Request
                </button>
              </div>
            </div>

            {activePage === 'All Requests' && (
              <div className={styles.filterRow}>
                {statusFilters.map((filterValue) => (
                  <button
                    type="button"
                    key={filterValue}
                    className={
                      statusFilter === filterValue
                        ? styles.activeFilterChip
                        : styles.filterChip
                    }
                    onClick={(event) => {
                      event.stopPropagation();
                      setStatusFilter(filterValue);
                    }}
                  >
                    {filterValue}
                  </button>
                ))}
              </div>
            )}

            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Batch ID</th>
                    <th>Customer</th>
                    <th>Offer</th>
                    <th>Vendor</th>
                    <th>Value</th>
                    <th>Submitted</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request.requestId}>
                      <td className={styles.idCell}>{request.requestId}</td>
                      <td>{request.batchId}</td>
                      <td className={styles.boldCell}>{request.customerName}</td>
                      <td>{request.offerName}</td>
                      <td>{request.vendor}</td>
                      <td className={styles.boldCell}>{formatCurrency(request.estimatedValue)}</td>
                      <td>{request.submittedDate}</td>
                      <td>
                        <span className={`${styles.statusBadge} ${statusClassMap[request.status]}`}>
                          {request.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {filteredRequests.length === 0 && (
                    <tr>
                      <td colSpan={8} className={styles.emptyState}>
                        No matching requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === 'Create Request' && (
          <section className={styles.panelCard}>
            <div className={styles.panelHeader}>
              <div>
                <h2>New Enterprise Offer Request</h2>
                <p className={styles.panelSubtext}>
                  Fill in the commercial offer details below to save a draft or submit for approval.
                </p>
              </div>
            </div>

            <form
              className={styles.formGrid}
              onSubmit={(event) => {
                event.preventDefault();
                createOfferRequest('Pending Approval');
              }}
            >
              <label className={styles.formField}>
                <span>Customer Name</span>
                <input
                  type="text"
                  placeholder="e.g. Contoso Enterprise"
                  value={customerName}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              </label>

              <label className={styles.formField}>
                <span>Offer Name</span>
                <input
                  type="text"
                  placeholder="e.g. Azure Cloud Migration"
                  value={offerName}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setOfferName(event.target.value)}
                />
              </label>

              <label className={styles.formField}>
                <span>Vendor</span>
                <select
                  value={vendor}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setVendor(event.target.value)}
                >
                  <option value="Microsoft">Microsoft</option>
                  <option value="Adobe">Adobe</option>
                  <option value="AWS">AWS</option>
                  <option value="Google Cloud">Google Cloud</option>
                  <option value="SAP">SAP</option>
                </select>
              </label>

              <label className={styles.formField}>
                <span>Batch ID</span>
                <input
                  type="text"
                  placeholder="e.g. BAT-004"
                  value={batchId}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setBatchId(event.target.value)}
                />
              </label>

              <label className={styles.formField}>
                <span>Estimated Value (INR)</span>
                <input
                  type="number"
                  min={1}
                  step={1000}
                  value={estimatedValue}
                  onClick={(event) => event.stopPropagation()}
                  onChange={(event) => setEstimatedValue(event.target.value)}
                />
              </label>

              {formError && <p className={styles.formError}>{formError}</p>}

              <div className={styles.formActions}>
                <button
                  type="submit"
                  className={styles.primaryBtn}
                  onClick={(event) => event.stopPropagation()}
                >
                  Submit for Approval
                </button>

                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={(event) => {
                    event.stopPropagation();
                    createOfferRequest('Draft');
                  }}
                >
                  Save as Draft
                </button>

                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={(event) => handleButtonNav(event, 'Home')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {activePage === 'My Requests' && (
          <section className={styles.panelCard}>
            <div className={styles.panelHeader}>
              <div>
                <h2>My Active & Draft Requests</h2>
                <p className={styles.panelSubtext}>
                  Submit saved drafts into the approval workflow or monitor active items.
                </p>
              </div>
            </div>

            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Batch ID</th>
                    <th>Customer</th>
                    <th>Offer</th>
                    <th>Vendor</th>
                    <th>Value</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {myRequests.map((request) => (
                    <tr key={request.requestId}>
                      <td className={styles.idCell}>{request.requestId}</td>
                      <td>{request.batchId}</td>
                      <td className={styles.boldCell}>{request.customerName}</td>
                      <td>{request.offerName}</td>
                      <td>{request.vendor}</td>
                      <td className={styles.boldCell}>{formatCurrency(request.estimatedValue)}</td>
                      <td>
                        <span className={`${styles.statusBadge} ${statusClassMap[request.status]}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>
                        {request.status === 'Draft' ? (
                          <button
                            type="button"
                            className={styles.submitButton}
                            onClick={(event) =>
                              updateStatus(event, request.requestId, 'Pending Approval')
                            }
                          >
                            Submit
                          </button>
                        ) : (
                          <span className={styles.mutedLabel}>In Review</span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {myRequests.length === 0 && (
                    <tr>
                      <td colSpan={8} className={styles.emptyState}>
                        No draft or active requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === 'Approvals' && (
          <section className={styles.panelCard}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Pending Approval Queue ({approvalQueue.length})</h2>
                <p className={styles.panelSubtext}>
                  Approve or reject incoming offer requests. Decisions update dashboard KPIs immediately.
                </p>
              </div>
            </div>

            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Batch ID</th>
                    <th>Customer</th>
                    <th>Offer</th>
                    <th>Vendor</th>
                    <th>Value</th>
                    <th>Submitted</th>
                    <th>Decision</th>
                  </tr>
                </thead>

                <tbody>
                  {approvalQueue.map((request) => (
                    <tr key={request.requestId}>
                      <td className={styles.idCell}>{request.requestId}</td>
                      <td>{request.batchId}</td>
                      <td className={styles.boldCell}>{request.customerName}</td>
                      <td>{request.offerName}</td>
                      <td>{request.vendor}</td>
                      <td className={styles.boldCell}>{formatCurrency(request.estimatedValue)}</td>
                      <td>{request.submittedDate}</td>
                      <td>
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            className={styles.approveButton}
                            onClick={(event) =>
                              updateStatus(event, request.requestId, 'Approved')
                            }
                          >
                            Approve
                          </button>

                          <button
                            type="button"
                            className={styles.rejectButton}
                            onClick={(event) =>
                              updateStatus(event, request.requestId, 'Rejected')
                            }
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {approvalQueue.length === 0 && (
                    <tr>
                      <td colSpan={8} className={styles.emptyState}>
                        All pending offers have been reviewed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activePage === 'How It Works' && (
          <section className={styles.moduleGrid}>
            <div className={styles.moduleCard}>
              <span className={styles.stepPill}>Step 1</span>
              <h3>Create Offer Draft</h3>
              <p>Capture customer, vendor, batch ID, and estimated deal value from the Add Request form.</p>
            </div>
            <div className={styles.moduleCard}>
              <span className={styles.stepPill}>Step 2</span>
              <h3>Submit for Review</h3>
              <p>Route the offer batch into the Pending Approval queue for commercial and partner checks.</p>
            </div>
            <div className={styles.moduleCard}>
              <span className={styles.stepPill}>Step 3</span>
              <h3>Approval Decision</h3>
              <p>Approvers review deal metrics and record an Approved or Rejected outcome in one click.</p>
            </div>
            <div className={styles.moduleCard}>
              <span className={styles.stepPill}>Step 4</span>
              <h3>Track & Report</h3>
              <p>Monitor live offer statuses, search across batches, and inspect pipeline values in Insights.</p>
            </div>
          </section>
        )}

        {activePage === 'Resources' && (
          <section className={styles.moduleGrid}>
            <div className={styles.moduleCard}>
              <h3>Offer Submission Guidelines</h3>
              <p>Standard eligibility criteria, commercial discount thresholds, and vendor batch rules.</p>
            </div>
            <div className={styles.moduleCard}>
              <h3>Pricing & Margin Templates</h3>
              <p>Approved calculator templates for Microsoft, AWS, Adobe, Google Cloud, and SAP offers.</p>
            </div>
            <div className={styles.moduleCard}>
              <h3>Approval SLAs</h3>
              <p>Target turnaround times and escalation contacts for high-value enterprise proposals.</p>
            </div>
          </section>
        )}

        {activePage === 'Insights' && (
          <React.Fragment>
            <section className={styles.stats}>
              <div className={styles.statCard}>
                <p>Total Pipeline Value</p>
                <h2>{formatCurrency(sumPipelineValue())}</h2>
              </div>

              <div className={styles.statCard}>
                <p>Approved Value</p>
                <h2>{formatCurrency(sumPipelineValue('Approved'))}</h2>
              </div>

              <div className={styles.statCard}>
                <p>Pending Value</p>
                <h2>{formatCurrency(sumPipelineValue('Pending Approval'))}</h2>
              </div>

              <div className={styles.statCard}>
                <p>Total Requests</p>
                <h2>{requests.length}</h2>
              </div>
            </section>

            <section className={styles.panelCard}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Pipeline Breakdown by Vendor</h2>
                  <p className={styles.panelSubtext}>Aggregated dynamically from current offer requests.</p>
                </div>
              </div>

              <div className={styles.tableScroll}>
                <table>
                  <thead>
                    <tr>
                      <th>Vendor</th>
                      <th>Requests</th>
                      <th>Total Estimated Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendorTotals.map((row) => (
                      <tr key={row.vendor}>
                        <td className={styles.boldCell}>{row.vendor}</td>
                        <td>{row.count}</td>
                        <td className={styles.boldCell}>{formatCurrency(row.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </React.Fragment>
        )}

        {activePage === 'Support' && (
          <section className={styles.moduleGrid}>
            <div className={styles.moduleCard}>
              <h3>FAQ: How do I submit a batch offer?</h3>
              <p>Use Add Request from the Home portal, enter the Batch ID (e.g. BAT-004), and select Submit for Approval.</p>
            </div>
            <div className={styles.moduleCard}>
              <h3>FAQ: Can I save incomplete offers?</h3>
              <p>Yes. Click Save as Draft to store the request locally and submit it later from My Requests.</p>
            </div>
            <div className={styles.moduleCard}>
              <h3>Latest Announcements</h3>
              <p>OfferFlow UI v1.1 prototype now supports full-width SharePoint layout, inline approval actions, and live vendor insights.</p>
            </div>
          </section>
        )}
      </main>

      <footer className={styles.footer}>
        OfferFlow | Enterprise Offer Management Portal | Prototype using fictional data
      </footer>
    </div>
  );
};

export default Ofrflw;
