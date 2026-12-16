import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { DisplayMode, Version } from '@microsoft/sp-core-library';
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField
} from '@microsoft/sp-property-pane';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { IReadonlyTheme } from '@microsoft/sp-component-base';

import * as strings from 'OfrflwWebPartStrings';
import Ofrflw from './components/Ofrflw';
import { IOfrflwProps } from './components/IOfrflwProps';

export interface IOfrflwWebPartProps {
  description: string;
}

export default class OfrflwWebPart extends BaseClientSideWebPart<IOfrflwWebPartProps> {

  private _isDarkTheme: boolean = false;
  private _environmentMessage: string = '';
  private _root: Root | undefined;
  private _observer: MutationObserver | undefined;
  private _isExpanding: boolean = false;
  private _rafId: number | undefined;

  public render(): void {
    const element: React.ReactElement<IOfrflwProps> = React.createElement(
      Ofrflw,
      {
        description: this.properties.description,
        isDarkTheme: this._isDarkTheme,
        environmentMessage: this._environmentMessage,
        userDisplayName: this.context.pageContext.user.displayName
      }
    );

    if (!this._root) {
      this._root = createRoot(this.domElement);
    }

    this._root.render(element);
    this._scheduleExpand();
    this._ensureHostObserver();
  }

  private _scheduleExpand(): void {
    this._expandHostContainers();

    if (this._rafId !== undefined) {
      window.cancelAnimationFrame(this._rafId);
    }

    this._rafId = window.requestAnimationFrame(() => {
      this._rafId = undefined;
      this._expandHostContainers();
    });
  }

  private _ensureHostObserver(): void {
    if (this._observer || typeof MutationObserver === 'undefined') {
      return;
    }

    const workbenchRoot: HTMLElement | undefined =
      document.getElementById('workbenchPageContent') ?? undefined;
    const canvasZone: HTMLElement | undefined =
      this.domElement.closest<HTMLElement>('.CanvasZone, [data-automation-id="CanvasZone"]') ?? undefined;
    const target: HTMLElement | undefined =
      workbenchRoot ?? canvasZone ?? this.domElement.parentElement ?? undefined;

    if (!target) {
      return;
    }

    this._observer = new MutationObserver((mutations: MutationRecord[]) => {
      if (this._isExpanding) {
        return;
      }

      const hasExternalMutation: boolean = mutations.some((mutation: MutationRecord) => {
        return mutation.target instanceof Node && !this.domElement.contains(mutation.target);
      });

      if (hasExternalMutation) {
        this._scheduleExpand();
      }
    });

    this._observer.observe(target, {
      attributes: true,
      attributeFilter: ['style', 'class'],
      childList: true,
      subtree: true
    });
  }

  private _expandHostContainers(): void {
    if (this._isExpanding || !this.domElement || !this.domElement.isConnected) {
      return;
    }

    this._isExpanding = true;

    try {
      const isEditMode: boolean = this.displayMode === DisplayMode.Edit;
      this._applyFullWidthStyle(this.domElement, true, !isEditMode);

      const hasWorkbenchRoot: boolean = Boolean(document.getElementById('workbenchPageContent'));
      let current: HTMLElement | undefined = this.domElement.parentElement ?? undefined;
      let depth: number = 0;

      while (current && depth < 16) {
        if (
          current.tagName === 'BODY' ||
          current.tagName === 'HTML' ||
          current.getAttribute('data-automation-id') === 'contentScrollRegion'
        ) {
          break;
        }

        const parent: HTMLElement | undefined = current.parentElement ?? undefined;
        const isWorkbenchRoot: boolean =
          current.id === 'workbenchPageContent' ||
          current.classList.contains('workbench-page-content');
        const isCanvasZone: boolean =
          current.classList.contains('CanvasZone') ||
          current.getAttribute('data-automation-id') === 'CanvasZone';

        this._applyFullWidthStyle(current, !isWorkbenchRoot || !isEditMode, !isEditMode);

        if (isWorkbenchRoot) {
          const leftPad: string = isEditMode ? '44px' : '0px';
          const rightPad: string = isEditMode ? '12px' : '0px';
          if (current.style.paddingLeft !== leftPad) {
            current.style.paddingLeft = leftPad;
          }
          if (current.style.paddingRight !== rightPad) {
            current.style.paddingRight = rightPad;
          }
          current.setAttribute('data-offerflow-edit', isEditMode ? 'true' : 'false');
        }

        if (isCanvasZone && !hasWorkbenchRoot) {
          break;
        }

        current = parent;
        depth += 1;
      }
    } finally {
      this._isExpanding = false;
    }
  }

  private _applyFullWidthStyle(
    element: HTMLElement,
    clearHorizontalPadding: boolean,
    clearTopSpacing: boolean
  ): void {
    if (element.style.maxWidth !== '100%') {
      element.style.maxWidth = '100%';
    }
    if (element.style.width !== '100%') {
      element.style.width = '100%';
    }
    if (element.style.minWidth !== '0px' && element.style.minWidth !== '0') {
      element.style.minWidth = '0';
    }
    if (element.style.marginLeft !== '0px' && element.style.marginLeft !== '0') {
      element.style.marginLeft = '0';
    }
    if (element.style.marginRight !== '0px' && element.style.marginRight !== '0') {
      element.style.marginRight = '0';
    }

    if (clearHorizontalPadding) {
      if (element.style.paddingLeft !== '0px' && element.style.paddingLeft !== '0') {
        element.style.paddingLeft = '0';
      }
      if (element.style.paddingRight !== '0px' && element.style.paddingRight !== '0') {
        element.style.paddingRight = '0';
      }
    }

    if (clearTopSpacing) {
      if (element.style.paddingTop !== '0px' && element.style.paddingTop !== '0') {
        element.style.paddingTop = '0';
      }
      if (element.style.marginTop !== '0px' && element.style.marginTop !== '0') {
        element.style.marginTop = '0';
      }
    }

    const parent: HTMLElement | undefined = element.parentElement ?? undefined;
    if (parent) {
      const parentStyle: CSSStyleDeclaration = window.getComputedStyle(parent);
      if (
        parentStyle.display.indexOf('flex') !== -1 &&
        parentStyle.flexDirection !== 'column' &&
        parentStyle.flexDirection !== 'column-reverse' &&
        element.style.flex !== '1 1 100%'
      ) {
        element.style.flex = '1 1 100%';
      }

      if (
        parentStyle.display.indexOf('grid') !== -1 &&
        element.style.gridColumn !== '1 / -1'
      ) {
        element.style.gridColumn = '1 / -1';
      }
    }
  }

  protected onInit(): Promise<void> {
    return this._getEnvironmentMessage().then(message => {
      this._environmentMessage = message;
    });
  }



  private _getEnvironmentMessage(): Promise<string> {
    if (!!this.context.sdks.microsoftTeams) { // running in Teams, office.com or Outlook
      return this.context.sdks.microsoftTeams.teamsJs.app.getContext()
        .then(context => {
          let environmentMessage: string = '';
          switch (context.app.host.name) {
            case 'Office': // running in Office
              environmentMessage = this.context.isServedFromLocalhost ? strings.AppLocalEnvironmentOffice : strings.AppOfficeEnvironment;
              break;
            case 'Outlook': // running in Outlook
              environmentMessage = this.context.isServedFromLocalhost ? strings.AppLocalEnvironmentOutlook : strings.AppOutlookEnvironment;
              break;
            case 'Teams': // running in Teams
            case 'TeamsModern':
              environmentMessage = this.context.isServedFromLocalhost ? strings.AppLocalEnvironmentTeams : strings.AppTeamsTabEnvironment;
              break;
            default:
              environmentMessage = strings.UnknownEnvironment;
          }

          return environmentMessage;
        });
    }

    return Promise.resolve(this.context.isServedFromLocalhost ? strings.AppLocalEnvironmentSharePoint : strings.AppSharePointEnvironment);
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) {
      return;
    }

    this._isDarkTheme = !!currentTheme.isInverted;
    const {
      semanticColors
    } = currentTheme;

    if (semanticColors) {
      this.domElement.style.setProperty('--bodyText', semanticColors.bodyText || null);
      this.domElement.style.setProperty('--link', semanticColors.link || null);
      this.domElement.style.setProperty('--linkHovered', semanticColors.linkHovered || null);
    }

  }

  protected onDispose(): void {
    if (this._rafId !== undefined) {
      window.cancelAnimationFrame(this._rafId);
      this._rafId = undefined;
    }

    this._observer?.disconnect();
    this._observer = undefined;
    this._root?.unmount();
    this._root = undefined;
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: strings.PropertyPaneDescription
          },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyPaneTextField('description', {
                  label: strings.DescriptionFieldLabel
                })
              ]
            }
          ]
        }
      ]
    };
  }
}
