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

const Ofrflw: React.FC<IOfrflwProps> = (props) => {

  const [activePage, setActivePage] =
    React.useState<string>('Dashboard');

  const [requests, setRequests] =
    React.useState<IOfferRequest[]>(sampleRequests);

  const [search, setSearch] =
    React.useState<string>('');

  const navigation = [
    'Dashboard',
    'All Requests',
    'Create Request',
    'My Requests',
    'Approvals',
    'Communications',
    'Resources',
    'Insights'
  ];

  const filteredRequests = requests.filter((request) => {
    const text = search.toLowerCase();

    return (
      request.requestId.toLowerCase().indexOf(text) !== -1 ||
      request.customerName.toLowerCase().indexOf(text) !== -1 ||
      request.offerName.toLowerCase().indexOf(text) !== -1
    );
  });

  const addRequest = (): void => {

    const newRequest: IOfferRequest = {
      requestId: `OFR-${Date.now()}`,
      batchId: 'BAT-DEMO',
      customerName: 'Demo Customer',
      offerName: 'Cloud Services',
      vendor: 'Microsoft',
      estimatedValue: 250000,
      submittedDate: new Date().toISOString().slice(0, 10),
      status: 'Draft'
    };

    setRequests((previous) => [newRequest, ...previous]);
    setActivePage('All Requests');
  };

  const countStatus = (
    status: IOfferRequest['status']
  ): number => {
    return requests.filter((r) => r.status === status).length;
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const showTable =
    activePage === 'Dashboard' ||
    activePage === 'All Requests';

  return (
    <div className={styles.app}>

      <aside className={styles.sidebar}>

        <div className={styles.brand}>
          <h2>OfferFlow</h2>
          <p>Enterprise Workspace</p>
        </div>

        <nav className={styles.navigation}>
          {navigation.map((item) => (
            <button
              type="button"
              key={item}
              className={
                activePage === item
                  ? styles.activeNav
                  : styles.navItem
              }
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

      </aside>

      <main className={styles.main}>

        <header className={styles.header}>
          <div>
            <p>Enterprise Offer Management</p>
            <h1>{activePage}</h1>
          </div>

          <div className={styles.userInfo}>
            {props.userDisplayName || 'Demo User'}
          </div>
        </header>

        {activePage === 'Dashboard' && (
          <React.Fragment>

            <section className={styles.welcome}>
              <h2>Manage your offers effortlessly</h2>

              <p>
                Create, submit and track business
                offer requests from one place.
              </p>

              <button
                type="button"
                onClick={() => setActivePage('Create Request')}
              >
                + Create Request
              </button>
            </section>

            <section className={styles.stats}>

              <div className={styles.card}>
                <p>Total Requests</p>
                <h2>{requests.length}</h2>
              </div>

              <div className={styles.card}>
                <p>Pending Approval</p>
                <h2>{countStatus('Pending Approval')}</h2>
              </div>

              <div className={styles.card}>
                <p>Approved</p>
                <h2>{countStatus('Approved')}</h2>
              </div>

              <div className={styles.card}>
                <p>Rejected</p>
                <h2>{countStatus('Rejected')}</h2>
              </div>

            </section>

          </React.Fragment>
        )}

        {showTable && (
          <section className={styles.tableCard}>

            <div className={styles.tableHeader}>
              <h2>Offer Requests</h2>

              <button
                type="button"
                onClick={() => setActivePage('Create Request')}
              >
                + New Request
              </button>
            </div>

            <input
              type="search"
              aria-label="Search offer requests"
              placeholder="Search requests..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <div className={styles.tableScroll}>
              <table>
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Customer</th>
                    <th>Offer</th>
                    <th>Vendor</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => (
                    <tr key={request.requestId}>
                      <td>{request.requestId}</td>
                      <td>{request.customerName}</td>
                      <td>{request.offerName}</td>
                      <td>{request.vendor}</td>
                      <td>
                        {formatCurrency(request.estimatedValue)}
                      </td>
                      <td>{request.status}</td>
                    </tr>
                  ))}

                  {filteredRequests.length === 0 && (
                    <tr>
                      <td colSpan={6}>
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
          <section className={styles.tableCard}>
            <h2>Create Offer Request</h2>

            <p>
              Create a demonstration offer request.
              The complete form will be added next.
            </p>

            <button type="button" onClick={addRequest}>
              Create Demo Request
            </button>
          </section>
        )}

        {!showTable &&
          activePage !== 'Create Request' && (
            <section className={styles.tableCard}>
              <h2>{activePage}</h2>
              <p>This module will be implemented next.</p>
            </section>
          )}

        <footer className={styles.footer}>
          OfferFlow | Enterprise Offer Management |
          Prototype using fictional data
        </footer>

      </main>

    </div>
  );
};

export default Ofrflw;