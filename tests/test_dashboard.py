import importlib.util
import json
import unittest
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('dashboard', ROOT / 'scripts/build_dashboard.py')
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)


class DashboardTest(unittest.TestCase):
    def setUp(self):
        self.history = json.loads((ROOT / 'examples/history-demo.json').read_text())
        self.today = date(2026, 12, 19)

    def test_early_late_and_missing_are_distinct(self):
        data = d.summarize(self.history, date(2026, 12, 13), self.today, self.today)
        self.assertEqual(data['states']['done'], 4)
        self.assertEqual(data['states']['partial'], 1)
        self.assertEqual(data['states']['missed'], 1)
        self.assertEqual(data['states']['unknown'], 1)
        self.assertEqual(len({r['activity_date'] for r in data['completed']}), 4)
        self.assertEqual(data['muscles']['legs'], 3)

    def test_actual_date_controls_cross_month_totals(self):
        history = {'daily_proposals': [{'id': 'p', 'name': 'תרגול', 'date': '2026-11-30'}],
                   'reports': [{'id': 'r', 'proposal_id': 'p', 'activity_date': '2026-12-01', 'status': 'completed'}]}
        november = d.summarize(history, date(2026, 11, 1), date(2026, 11, 30), self.today)
        december = d.summarize(history, date(2026, 12, 1), date(2026, 12, 31), self.today)
        self.assertEqual(november['states']['done'], 1)
        self.assertEqual(len(november['completed']), 0)
        self.assertEqual(len(december['completed']), 1)

    def test_corrections_replace_old_report(self):
        history = {'reports': [{'id': 'a', 'status': 'completed'}, {'id': 'b', 'supersedes': 'a', 'status': 'rest'}]}
        self.assertEqual([r['id'] for r in d.active_reports(history)], ['b'])

    def test_html_escapes_report_names(self):
        self.history['daily_proposals'][0]['name'] = '<script>alert(1)</script>'
        output = d.render(self.history, date(2026, 12, 13), self.today, self.today, 'בדיקה', True)
        self.assertNotIn('<script>', output)
        self.assertIn('&lt;script&gt;', output)
        self.assertIn('הדגמה בלבד', output)


if __name__ == '__main__':
    unittest.main()
