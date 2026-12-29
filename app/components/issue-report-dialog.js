import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { action } from '@ember/object';
import { formatIssueReport } from 'emberquest/utils/issue-report';

export default class IssueReportDialog extends Component {
  @tracked description = '';
  @tracked status = '';
  get report() { return formatIssueReport(this.args.data, this.description); }
  get canShare() { return typeof navigator.share === 'function'; }

  @action updateDescription(event) {
    this.description = event.target.value;
    this.status = '';
  }

  @action async copyReport() {
    try {
      await navigator.clipboard.writeText(this.report);
      this.status = 'Copied. Paste the report into your ChatGPT conversation.';
    } catch (_) {
      this.status = 'Copy unavailable. Select and copy the report text below.';
    }
  }

  @action async shareReport() {
    try {
      await navigator.share({ title: 'EmberQuest issue report', text: this.report });
      this.status = 'Report shared.';
    } catch (error) {
      if (error.name !== 'AbortError') this.status = 'Sharing unavailable. Try Copy report instead.';
    }
  }
}
